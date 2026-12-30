import { TestBed } from '@angular/core/testing';

import { ContrastService } from './contrast.service';

describe('ContrastService', () => {
  let service: ContrastService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ContrastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('.color', () => {
    it('is a signal containing the current contrast color', () => {
      pending('TODO');
    });
  });

  describe('.markChanged()', () => {
    it('updates the contrast color if the old color matches the current contrast color', () => {
      pending('TODO');
    });

    it('does nothing if the old color does not match the current contrast color', () => {
      pending('TODO');
    });
  });

  describe('.setColor()', () => {
    it('updates the contrast color', () => {
      pending('TODO');
    });
  });

  describe('.clear()', () => {
    it('clears the contrast color', () => {
      pending('TODO');
    });
  });

  describe('.contrast()', () => {
    it('returns a signal that gives the contrast of the argument against the contrast color', () => {
      pending('TODO');
    });
  });
});
