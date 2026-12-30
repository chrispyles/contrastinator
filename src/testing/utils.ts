import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';

export function query(de: DebugElement, selector: string): DebugElement {
  return de.query(By.css(selector));
}

export function queryAll(de: DebugElement, selector: string): DebugElement[] {
  return de.queryAll(By.css(selector));
}
