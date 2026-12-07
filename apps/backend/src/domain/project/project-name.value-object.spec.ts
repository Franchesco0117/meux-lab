import { describe, expect, it } from 'vitest';
import {
  InvalidProjectNameError,
  ProjectName,
} from './project-name.value-object.js';

describe('ProjectName', () => {
  it('trims leading and trailing whitespace on valid names', () => {
    const name = ProjectName.create('  usability evaluation  ');
    expect(name.value).toBe('usability evaluation');
  });

  it.each([
    'navigation evaluation',
    'diseño con ñ y acentos ááééííóóúú',
    'Test_01 - Card Sorting (v20), final',
    'a'.repeat(50),
  ])('accepts valid project name: %s', (raw) => {
    const name = ProjectName.create(raw);
    expect(name.value).toBe(raw.trim());
  });

  it.each([
    ['', 'empty'],
    ['   ', 'empty'],
    ['a'.repeat(51), 'name too long'],
    ['Proyecto @ inválido', 'invalid characters'],
    ['Project #1', 'invalid characters'],
    ['Project / route', 'invalid characters'],
  ])('rejects invalid name %j with InvalidProjectNameError (%s)', (raw) => {
    expect(() => ProjectName.create(raw)).toThrow(InvalidProjectNameError);
  });
});
