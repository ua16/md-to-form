import { marked } from 'marked';
import { findFormBlocks, findImplicitFormBlocks, parseDirective, extractSelectOptions, extractButtonContent, isFormDirective } from './parser';
import { generateForm, generateFormElement } from './formElements';
import { FormBlock } from './types';

/**
 * Processes a form block and converts all directives to HTML
 */
async function processFormBlock(formBlock: FormBlock): Promise<string> {
  const lines = formBlock.content.split('\n');
  const htmlParts: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const directive = parseDirective(line);

    if (directive) {
      switch (directive.directive) {
        case 'select': {
          const { options, linesConsumed } = extractSelectOptions(lines, i + 1);
          const html = await generateFormElement('select', directive.attributes, undefined, options);
          htmlParts.push(html);
          i += linesConsumed + 1; // +1 for the directive line itself
          break;
        }

        case 'textarea': {
          const html = await generateFormElement('textarea', directive.attributes);
          htmlParts.push(html);
          i++;
          break;
        }

        case 'button': {
          const { content, linesConsumed } = extractButtonContent(lines, i + 1);
          const html = await generateFormElement('button', directive.attributes, content);
          htmlParts.push(html);
          i += linesConsumed + 1; // +1 for the directive line itself
          break;
        }

        case 'input': {
          const html = await generateFormElement(directive.directive, directive.attributes);
          htmlParts.push(html);
          i++;
          break;
        }

        case 'checkbox': {
          // Checkboxes should have their label text extracted and wrapped
          // Text should be on the next line (same line would be attributes)
          let content = '';
          let linesConsumed = 1;
          
          if (i + 1 < lines.length && !isFormDirective(lines[i + 1])) {
            // Get content from next line if it's not a directive
            content = lines[i + 1].trim();
            if (content) {
              linesConsumed = 2;
            }
          }
          
          // Generate the checkbox input
          const checkboxHtml = await generateFormElement('checkbox', directive.attributes);
          
          // If there's content, wrap it in a label
          if (content) {
            const labelHtml = await marked.parseInline(content.trim());
            htmlParts.push(`<label>${checkboxHtml} ${labelHtml}</label>`);
          } else {
            htmlParts.push(checkboxHtml);
          }
          
          i += linesConsumed;
          break;
        }

        case 'radio': {
          // Radio buttons should have their label text extracted and wrapped
          // Text should be on the next line (same line would be attributes)
          let content = '';
          let linesConsumed = 1;
          
          if (i + 1 < lines.length && !isFormDirective(lines[i + 1])) {
            // Get content from next line if it's not a directive
            content = lines[i + 1].trim();
            if (content) {
              linesConsumed = 2;
            }
          }
          
          // Generate the radio input
          const radioHtml = await generateFormElement('radio', directive.attributes);
          
          // If there's content, wrap it in a label
          if (content) {
            const labelHtml = await marked.parseInline(content.trim());
            htmlParts.push(`<label>${radioHtml} ${labelHtml}</label>`);
          } else {
            htmlParts.push(radioHtml);
          }
          
          i += linesConsumed;
          break;
        }

        case 'label': {
          // Label might have content on the same line or next lines
          let content = '';
          let linesConsumed = 1;
          
          // Check if there's content after the directive on the same line
          const lineAfterDirective = line.replace(/^@\w+\s*/, '').trim();
          if (lineAfterDirective) {
            content = lineAfterDirective;
          } else if (i + 1 < lines.length && !isFormDirective(lines[i + 1])) {
            // Get content from next line if it's not a directive
            content = lines[i + 1].trim();
            linesConsumed = 2;
          }
          
          const html = await generateFormElement('label', directive.attributes, content);
          htmlParts.push(html);
          i += linesConsumed;
          break;
        }

        case 'fieldset': {
          // Fieldset can contain other elements - process until closing or next top-level directive
          // For simplicity, we'll process until we hit a non-nested directive
          // This is a simplified implementation
          const html = await generateFormElement('fieldset', directive.attributes, '');
          htmlParts.push(html);
          i++;
          break;
        }

        case 'legend': {
          let content = '';
          let linesConsumed = 1;
          
          const lineAfterDirective = line.replace(/^@\w+\s*/, '').trim();
          if (lineAfterDirective) {
            content = lineAfterDirective;
          } else if (i + 1 < lines.length && !isFormDirective(lines[i + 1])) {
            content = lines[i + 1].trim();
            linesConsumed = 2;
          }
          
          const html = await generateFormElement('legend', directive.attributes, content);
          htmlParts.push(html);
          i += linesConsumed;
          break;
        }

        default:
          // Unknown directive - skip it
          i++;
          break;
      }
    } else {
      // Regular markdown content - process it
      if (line.trim()) {
        const processed = await marked.parse(line);
        htmlParts.push(String(processed).trim());
      }
      i++;
    }
  }

  const formContent = htmlParts.join('\n');
  return generateForm(formBlock.attributes, formContent);
}

/**
 * Main function to convert markdown with forms to HTML
 */
export async function mdToHtml(markdown: string): Promise<string> {
  // Find explicit form blocks (with @form-start/@form-end)
  const explicitFormBlocks = findFormBlocks(markdown);
  
  // Find implicit form blocks (form directives without @form-start/@form-end)
  const implicitFormBlocks = findImplicitFormBlocks(markdown, explicitFormBlocks);
  
  // Merge and sort all form blocks by start line
  const allFormBlocks: FormBlock[] = [...explicitFormBlocks, ...implicitFormBlocks].sort(
    (a, b) => a.startLine - b.startLine
  );
  
  const lines = markdown.split('\n');
  const resultParts: string[] = [];
  let lastProcessedIndex = 0;

  // Process each form block
  for (const formBlock of allFormBlocks) {
    // Add content before this form block
    if (formBlock.startLine > lastProcessedIndex) {
      const beforeForm = lines.slice(lastProcessedIndex, formBlock.startLine).join('\n');
      if (beforeForm.trim()) {
        const parsed = await marked.parse(beforeForm);
        resultParts.push(String(parsed));
      }
    }

    // Process the form block
    const formHtml = await processFormBlock(formBlock);
    resultParts.push(formHtml);

    lastProcessedIndex = formBlock.endLine + 1;
  }

  // Add remaining content after the last form block
  if (lastProcessedIndex < lines.length) {
    const afterForms = lines.slice(lastProcessedIndex).join('\n');
    if (afterForms.trim()) {
      const parsed = await marked.parse(afterForms);
      resultParts.push(String(parsed));
    }
  }

  return resultParts.join('\n\n').trim();
}

// Export types
export * from './types';
