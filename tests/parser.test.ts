import { parseAttributes, parseDirective, findFormBlocks, extractSelectOptions, extractButtonContent } from '../src/parser';

describe('Parser', () => {
  describe('parseAttributes', () => {
    it('should parse boolean attributes', () => {
      const result = parseAttributes('multiple');
      expect(result).toEqual({ multiple: true });
    });

    it('should parse key-value attributes', () => {
      const result = parseAttributes('name="username"');
      expect(result).toEqual({ name: 'username' });
    });

    it('should parse multiple attributes', () => {
      const result = parseAttributes('rows="10" cols="20"');
      expect(result).toEqual({ rows: '10', cols: '20' });
    });

    it('should parse mixed boolean and key-value attributes', () => {
      const result = parseAttributes('multiple name="select1"');
      expect(result).toEqual({ multiple: true, name: 'select1' });
    });

    it('should handle empty string', () => {
      const result = parseAttributes('');
      expect(result).toEqual({});
    });

    it('should handle single quotes', () => {
      const result = parseAttributes("name='test'");
      expect(result).toEqual({ name: 'test' });
    });
  });

  describe('parseDirective', () => {
    it('should parse simple directive', () => {
      const result = parseDirective('@select');
      expect(result).toEqual({
        directive: 'select',
        attributes: {},
        lineNumber: 0
      });
    });

    it('should parse directive with attributes', () => {
      const result = parseDirective('@select multiple');
      expect(result).toEqual({
        directive: 'select',
        attributes: { multiple: true },
        lineNumber: 0
      });
    });

    it('should parse directive with key-value attributes', () => {
      const result = parseDirective('@input name="username" type="text"');
      expect(result).toEqual({
        directive: 'input',
        attributes: { name: 'username', type: 'text' },
        lineNumber: 0
      });
    });

    it('should return null for non-directive line', () => {
      const result = parseDirective('Regular text');
      expect(result).toBeNull();
    });
  });

  describe('findFormBlocks', () => {
    it('should find a simple form block', () => {
      const markdown = `@form-start
@select
- Option 1
@form-end`;
      const result = findFormBlocks(markdown);
      expect(result).toHaveLength(1);
      expect(result[0].startLine).toBe(0);
      expect(result[0].endLine).toBe(3);
      expect(result[0].attributes).toEqual({});
    });

    it('should find form block with attributes', () => {
      const markdown = `@form-start action="/submit" method="post"
@button
Submit
@form-end`;
      const result = findFormBlocks(markdown);
      expect(result).toHaveLength(1);
      expect(result[0].attributes).toEqual({ action: '/submit', method: 'post' });
    });

    it('should find multiple form blocks', () => {
      const markdown = `@form-start
@button
Button 1
@form-end

@form-start
@button
Button 2
@form-end`;
      const result = findFormBlocks(markdown);
      expect(result).toHaveLength(2);
    });

    it('should handle unclosed form block', () => {
      const markdown = `@form-start
@button
Button
`;
      const result = findFormBlocks(markdown);
      expect(result).toHaveLength(1);
      expect(result[0].endLine).toBeGreaterThan(result[0].startLine);
    });
  });

  describe('extractSelectOptions', () => {
    it('should extract options from markdown list', () => {
      const lines = [
        '@select',
        '- Option 1',
        '- Option 2',
        '- Option 3'
      ];
      const result = extractSelectOptions(lines, 1);
      expect(result.options).toEqual(['Option 1', 'Option 2', 'Option 3']);
      expect(result.linesConsumed).toBe(3);
    });

    it('should stop at empty line followed by non-list', () => {
      const lines = [
        '@select',
        '- Option 1',
        '',
        'Regular text'
      ];
      const result = extractSelectOptions(lines, 1);
      expect(result.options).toEqual(['Option 1']);
      expect(result.linesConsumed).toBe(2);
    });

    it('should stop at directive', () => {
      const lines = [
        '@select',
        '- Option 1',
        '@button'
      ];
      const result = extractSelectOptions(lines, 1);
      expect(result.options).toEqual(['Option 1']);
      expect(result.linesConsumed).toBe(1);
    });
  });

  describe('extractButtonContent', () => {
    it('should extract button content', () => {
      const lines = [
        '@button',
        'Click Me'
      ];
      const result = extractButtonContent(lines, 1);
      expect(result.content).toBe('Click Me');
      expect(result.linesConsumed).toBe(1);
    });

    it('should extract multi-line button content', () => {
      const lines = [
        '@button',
        'Click',
        'Me'
      ];
      const result = extractButtonContent(lines, 1);
      expect(result.content).toBe('Click\nMe');
      expect(result.linesConsumed).toBe(2);
    });

    it('should stop at empty line after content', () => {
      const lines = [
        '@button',
        'Click Me',
        '',
        'Other content'
      ];
      const result = extractButtonContent(lines, 1);
      expect(result.content).toBe('Click Me');
      expect(result.linesConsumed).toBe(1);
    });

    it('should stop at directive', () => {
      const lines = [
        '@button',
        'Click Me',
        '@select'
      ];
      const result = extractButtonContent(lines, 1);
      expect(result.content).toBe('Click Me');
      expect(result.linesConsumed).toBe(1);
    });
  });
});
