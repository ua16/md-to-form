import { FormAttributes } from './types';
import { marked } from 'marked';

/**
 * Converts attributes object to HTML attribute string
 */
function attributesToString(attributes: FormAttributes): string {
  const parts: string[] = [];
  
  for (const [key, value] of Object.entries(attributes)) {
    if (value === true) {
      parts.push(key);
    } else if (value !== false && value !== null && value !== undefined) {
      parts.push(`${key}="${String(value).replace(/"/g, '&quot;')}"`);
    }
  }
  
  return parts.length > 0 ? ' ' + parts.join(' ') : '';
}

/**
 * Generates HTML for a select element with options
 */
export function generateSelect(attributes: FormAttributes, options: string[]): string {
  const attrs = attributesToString(attributes);
  const optionElements = options
    .map(option => {
      const trimmed = option.trim();
      return `    <option value="${trimmed.replace(/"/g, '&quot;')}">${trimmed}</option>`;
    })
    .join('\n');
  
  return `<select${attrs}>\n${optionElements}\n</select>`;
}

/**
 * Generates HTML for a textarea element
 */
export function generateTextarea(attributes: FormAttributes, content: string = ''): string {
  const attrs = attributesToString(attributes);
  return `<textarea${attrs}>${content}</textarea>`;
}

/**
 * Generates HTML for a button element
 * Content is processed as markdown if needed
 */
export async function generateButton(attributes: FormAttributes, content: string): Promise<string> {
  const attrs = attributesToString(attributes);
  // Process content as markdown
  const htmlContent = await marked.parseInline(content.trim());
  return `<button${attrs}>${htmlContent}</button>`;
}

/**
 * Generates HTML for an input element
 */
export function generateInput(attributes: FormAttributes): string {
  const attrs = attributesToString(attributes);
  return `<input${attrs}>`;
}

/**
 * Generates HTML for a checkbox input
 */
export function generateCheckbox(attributes: FormAttributes): string {
  const attrs = attributesToString(attributes);
  return `<input type="checkbox"${attrs}>`;
}

/**
 * Generates HTML for a radio input
 */
export function generateRadio(attributes: FormAttributes): string {
  const attrs = attributesToString(attributes);
  return `<input type="radio"${attrs}>`;
}

/**
 * Generates HTML for a label element
 * Content is processed as markdown
 */
export async function generateLabel(attributes: FormAttributes, content: string): Promise<string> {
  const attrs = attributesToString(attributes);
  const htmlContent = await marked.parseInline(content.trim());
  return `<label${attrs}>${htmlContent}</label>`;
}

/**
 * Generates HTML for a fieldset element
 */
export function generateFieldset(attributes: FormAttributes, content: string): string {
  const attrs = attributesToString(attributes);
  return `<fieldset${attrs}>\n${content}\n</fieldset>`;
}

/**
 * Generates HTML for a legend element
 * Content is processed as markdown
 */
export async function generateLegend(attributes: FormAttributes, content: string): Promise<string> {
  const attrs = attributesToString(attributes);
  const htmlContent = await marked.parseInline(content.trim());
  return `<legend${attrs}>${htmlContent}</legend>`;
}

/**
 * Generates HTML for a form element wrapper
 */
export function generateForm(attributes: FormAttributes, content: string): string {
  const attrs = attributesToString(attributes);
  return `<form${attrs}>\n${content}\n</form>`;
}

/**
 * Generates HTML for any form element based on type
 */
export async function generateFormElement(
  type: string,
  attributes: FormAttributes,
  content?: string,
  options?: string[]
): Promise<string> {
  switch (type) {
    case 'select':
      if (!options || options.length === 0) {
        return generateSelect(attributes, []);
      }
      return generateSelect(attributes, options);
    
    case 'textarea':
      return generateTextarea(attributes, content || '');
    
    case 'button':
      if (!content) {
        return await generateButton(attributes, '');
      }
      return await generateButton(attributes, content);
    
    case 'input':
      return generateInput(attributes);
    
    case 'checkbox':
      return generateCheckbox(attributes);
    
    case 'radio':
      return generateRadio(attributes);
    
    case 'label':
      if (!content) {
        return await generateLabel(attributes, '');
      }
      return await generateLabel(attributes, content);
    
    case 'fieldset':
      return generateFieldset(attributes, content || '');
    
    case 'legend':
      if (!content) {
        return await generateLegend(attributes, '');
      }
      return await generateLegend(attributes, content);
    
    default:
      throw new Error(`Unknown form element type: ${type}`);
  }
}
