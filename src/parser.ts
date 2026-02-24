import { FormBlock, FormAttributes, ParsedFormDirective } from './types';

/**
 * Parses attributes from a directive line
 * Supports both boolean attributes and key-value attributes
 * Example: "multiple" -> { multiple: true }
 * Example: 'name="username"' -> { name: "username" }
 * Example: 'rows="10" cols="20"' -> { rows: "10", cols: "20" }
 */
export function parseAttributes(attributeString: string): FormAttributes {
  const attributes: FormAttributes = {};
  
  if (!attributeString || !attributeString.trim()) {
    return attributes;
  }

  // Match key="value" or key='value' patterns
  const keyValueRegex = /(\w+)=["']([^"']+)["']/g;
  let match;
  const keyValueKeys = new Set<string>();
  
  // Extract all key-value pairs
  while ((match = keyValueRegex.exec(attributeString)) !== null) {
    attributes[match[1]] = match[2];
    keyValueKeys.add(match[1]);
  }

  // Remove all key-value pairs from the string to find boolean attributes
  // Replace key="value" patterns with empty string
  let remainingText = attributeString.replace(/\w+=["'][^"']+["']/g, '');
  
  // Extract words that aren't part of key-value pairs
  const allWords = remainingText.match(/\b\w+\b/g) || [];
  
  for (const word of allWords) {
    if (!keyValueKeys.has(word) && word.trim()) {
      attributes[word] = true;
    }
  }

  return attributes;
}

/**
 * Extracts the directive name and attributes from a line
 * Example: "@select multiple" -> { directive: "select", attributes: { multiple: true } }
 */
export function parseDirective(line: string): ParsedFormDirective | null {
  const directiveMatch = line.match(/^@(\w+)(?:\s+(.+))?$/);
  if (!directiveMatch) {
    return null;
  }

  const directive = directiveMatch[1];
  const attributeString = directiveMatch[2] || '';
  const attributes = parseAttributes(attributeString);

  return {
    directive,
    attributes,
    lineNumber: 0 // Will be set by caller if needed
  };
}

/**
 * Finds all form blocks in the markdown text
 * Returns an array of form blocks with their start/end positions and attributes
 */
export function findFormBlocks(markdown: string): FormBlock[] {
  const lines = markdown.split('\n');
  const formBlocks: FormBlock[] = [];
  let currentFormBlock: FormBlock | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const formStartMatch = line.match(/^@form-start(?:\s+(.+))?$/);
    const formEndMatch = line.match(/^@form-end$/);

    if (formStartMatch) {
      if (currentFormBlock) {
        // Nested form start - close previous form at this line
        currentFormBlock.endLine = i - 1;
        formBlocks.push(currentFormBlock);
      }
      
      const attributeString = formStartMatch[1] || '';
      currentFormBlock = {
        startLine: i,
        endLine: lines.length - 1, // Will be updated when form-end is found
        attributes: parseAttributes(attributeString),
        content: ''
      };
    } else if (formEndMatch && currentFormBlock) {
      currentFormBlock.endLine = i;
      currentFormBlock.content = lines
        .slice(currentFormBlock.startLine + 1, i)
        .join('\n');
      formBlocks.push(currentFormBlock);
      currentFormBlock = null;
    }
  }

  // If there's an unclosed form, include it
  if (currentFormBlock) {
    currentFormBlock.endLine = lines.length - 1;
    currentFormBlock.content = lines
      .slice(currentFormBlock.startLine + 1)
      .join('\n');
    formBlocks.push(currentFormBlock);
  }

  return formBlocks;
}

/**
 * Finds implicit form blocks (consecutive form element directives without @form-start/@form-end)
 * Returns an array of form blocks with empty attributes
 * 
 * Groups form element directives together, including any markdown content between them.
 * A block ends when we encounter a line that is part of an explicit form block or
 * when we have a significant gap (multiple empty lines or non-form content that suggests
 * the form has ended).
 */
export function findImplicitFormBlocks(markdown: string, explicitFormBlocks: FormBlock[]): FormBlock[] {
  const lines = markdown.split('\n');
  const implicitBlocks: FormBlock[] = [];
  
  // Create a set of line indices that are part of explicit form blocks
  const explicitLineIndices = new Set<number>();
  for (const block of explicitFormBlocks) {
    for (let i = block.startLine; i <= block.endLine; i++) {
      explicitLineIndices.add(i);
    }
  }
  
  // Find consecutive form element directives that are not part of explicit blocks
  let currentBlockStart: number | null = null;
  let currentBlockEnd: number | null = null;
  let consecutiveEmptyLines = 0;
  
  for (let i = 0; i < lines.length; i++) {
    // Skip if this line is part of an explicit form block
    if (explicitLineIndices.has(i)) {
      // If we were building an implicit block, finalize it
      if (currentBlockStart !== null && currentBlockEnd !== null) {
        implicitBlocks.push({
          startLine: currentBlockStart,
          endLine: currentBlockEnd,
          attributes: {},
          content: lines.slice(currentBlockStart, currentBlockEnd + 1).join('\n')
        });
        currentBlockStart = null;
        currentBlockEnd = null;
        consecutiveEmptyLines = 0;
      }
      continue;
    }
    
    // Check if this is a form element directive (not form-start or form-end)
    if (isFormElementDirective(lines[i])) {
      if (currentBlockStart === null) {
        currentBlockStart = i;
        currentBlockEnd = i;
      } else {
        currentBlockEnd = i;
      }
      consecutiveEmptyLines = 0;
    } else if (lines[i].trim() === '') {
      // Empty line - continue building the block (forms can have empty lines)
      if (currentBlockStart !== null) {
        currentBlockEnd = i;
        consecutiveEmptyLines++;
        // If we have too many consecutive empty lines (3+), end the block
        if (consecutiveEmptyLines >= 3) {
          implicitBlocks.push({
            startLine: currentBlockStart,
            endLine: currentBlockEnd - consecutiveEmptyLines,
            attributes: {},
            content: lines.slice(currentBlockStart, currentBlockEnd - consecutiveEmptyLines + 1).join('\n')
          });
          currentBlockStart = null;
          currentBlockEnd = null;
          consecutiveEmptyLines = 0;
        }
      }
    } else {
      // Non-empty, non-directive line
      if (currentBlockStart !== null) {
        // Include this line in the form (forms can contain markdown content)
        currentBlockEnd = i;
        consecutiveEmptyLines = 0;
      }
    }
  }
  
  // Finalize any remaining block
  if (currentBlockStart !== null && currentBlockEnd !== null) {
    implicitBlocks.push({
      startLine: currentBlockStart,
      endLine: currentBlockEnd,
      attributes: {},
      content: lines.slice(currentBlockStart, currentBlockEnd + 1).join('\n')
    });
  }
  
  return implicitBlocks;
}

/**
 * Checks if a line is a form directive
 */
export function isFormDirective(line: string): boolean {
  return /^@(form-start|form-end|select|textarea|button|input|checkbox|radio|label|fieldset|legend)/.test(line);
}

/**
 * Checks if a line is a form element directive (excludes form-start and form-end)
 */
export function isFormElementDirective(line: string): boolean {
  return /^@(select|textarea|button|input|checkbox|radio|label|fieldset|legend)/.test(line);
}

/**
 * Finds all form directive lines in the markdown
 * Returns an array of line indices that contain form directives
 */
export function findAllFormDirectives(markdown: string): number[] {
  const lines = markdown.split('\n');
  const directiveLines: number[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    if (isFormDirective(lines[i])) {
      directiveLines.push(i);
    }
  }
  
  return directiveLines;
}

/**
 * Extracts markdown list items from lines following a select directive
 * Returns the options and the number of lines consumed
 */
export function extractSelectOptions(lines: string[], startIndex: number): { options: string[]; linesConsumed: number } {
  const options: string[] = [];
  let linesConsumed = 0;
  let i = startIndex;

  while (i < lines.length) {
    const line = lines[i].trim();
    
    // Stop if we hit another directive
    if (isFormDirective(lines[i])) {
      break;
    }

    // Match markdown list items (-, *, or numbered)
    const listMatch = line.match(/^[-*]\s+(.+)$/);
    if (listMatch) {
      options.push(listMatch[1]);
      linesConsumed++;
      i++;
    } else if (line === '') {
      // Empty line - check if next line is a list item
      if (i + 1 < lines.length) {
        const nextLine = lines[i + 1].trim();
        if (nextLine.match(/^[-*]\s+/)) {
          // Next line is a list item, continue
          linesConsumed++;
          i++;
        } else {
          // Next line is not a list item, stop (but consume the empty line)
          linesConsumed++;
          break;
        }
      } else {
        // End of input
        linesConsumed++;
        break;
      }
    } else {
      // Non-list content - stop
      break;
    }
  }

  return { options, linesConsumed };
}

/**
 * Extracts content for a button directive
 * Returns the content and number of lines consumed
 */
export function extractButtonContent(lines: string[], startIndex: number): { content: string; linesConsumed: number } {
  let content = '';
  let linesConsumed = 0;
  let i = startIndex;

  while (i < lines.length) {
    const line = lines[i];
    
    // Stop if we hit another directive
    if (isFormDirective(line)) {
      break;
    }

    if (line.trim() !== '') {
      if (content) {
        content += '\n' + line;
      } else {
        content = line;
      }
      linesConsumed++;
    } else if (content) {
      // Empty line after content - stop
      break;
    }
    
    i++;
  }

  return { content, linesConsumed };
}
