import assert from 'node:assert/strict';
import test from 'node:test';
import { withBase } from '../src/paths.ts';

test('links work at the domain root and under a GitHub Pages repository', () => {
  for (const [path, expected] of [
    ['/', '/new-portfolio/'],
    ['/proyectos', '/new-portfolio/proyectos'],
    ['/#projects', '/new-portfolio/#projects'],
    ['/figure.svg', '/new-portfolio/figure.svg'],
  ]) {
    assert.equal(withBase(path, '/'), path);
    assert.equal(withBase(path, '/new-portfolio'), expected);
    assert.equal(withBase(path, '/new-portfolio/'), expected);
  }
});
