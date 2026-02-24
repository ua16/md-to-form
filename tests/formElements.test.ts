import {
  generateSelect,
  generateTextarea,
  generateInput,
  generateCheckbox,
  generateRadio,
  generateForm
} from '../src/formElements';

describe('Form Elements', () => {
  describe('generateSelect', () => {
    it('should generate select with options', () => {
      const result = generateSelect({}, ['Option 1', 'Option 2']);
      expect(result).toContain('<select>');
      expect(result).toContain('</select>');
      expect(result).toContain('<option value="Option 1">Option 1</option>');
      expect(result).toContain('<option value="Option 2">Option 2</option>');
    });

    it('should generate select with attributes', () => {
      const result = generateSelect({ multiple: true, name: 'test' }, ['Option 1']);
      expect(result).toContain('multiple');
      expect(result).toContain('name="test"');
    });
  });

  describe('generateTextarea', () => {
    it('should generate textarea', () => {
      const result = generateTextarea({});
      expect(result).toBe('<textarea></textarea>');
    });

    it('should generate textarea with attributes', () => {
      const result = generateTextarea({ rows: '10', cols: '20' });
      expect(result).toContain('rows="10"');
      expect(result).toContain('cols="20"');
    });

    it('should generate textarea with content', () => {
      const result = generateTextarea({}, 'Default text');
      expect(result).toBe('<textarea>Default text</textarea>');
    });
  });

  describe('generateInput', () => {
    it('should generate input', () => {
      const result = generateInput({});
      expect(result).toBe('<input>');
    });

    it('should generate input with attributes', () => {
      const result = generateInput({ type: 'text', name: 'username' });
      expect(result).toContain('type="text"');
      expect(result).toContain('name="username"');
    });
  });

  describe('generateCheckbox', () => {
    it('should generate checkbox input', () => {
      const result = generateCheckbox({});
      expect(result).toContain('type="checkbox"');
    });
  });

  describe('generateRadio', () => {
    it('should generate radio input', () => {
      const result = generateRadio({});
      expect(result).toContain('type="radio"');
    });
  });

  describe('generateForm', () => {
    it('should generate form wrapper', () => {
      const result = generateForm({}, '<input>');
      expect(result).toContain('<form>');
      expect(result).toContain('</form>');
      expect(result).toContain('<input>');
    });

    it('should generate form with attributes', () => {
      const result = generateForm({ action: '/submit', method: 'post' }, '');
      expect(result).toContain('action="/submit"');
      expect(result).toContain('method="post"');
    });
  });
});
