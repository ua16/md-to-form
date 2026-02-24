/**
 * Type definitions for the markdown to HTML with forms converter
 */

export interface FormAttributes {
  [key: string]: string | boolean;
}

export interface FormBlock {
  startLine: number;
  endLine: number;
  attributes: FormAttributes;
  content: string;
}

export interface FormElement {
  type: 'select' | 'textarea' | 'button' | 'input' | 'checkbox' | 'radio' | 'label' | 'fieldset' | 'legend';
  attributes: FormAttributes;
  content?: string;
  options?: string[];
}

export interface ParsedFormDirective {
  directive: string;
  attributes: FormAttributes;
  lineNumber: number;
}

export interface ParserState {
  inForm: boolean;
  currentFormBlock?: FormBlock;
  formBlocks: FormBlock[];
  processedContent: string[];
}
