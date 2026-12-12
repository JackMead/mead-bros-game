import type { Chapter } from '../types';
import { prologue } from './00-prologue';
import { whitby } from './01-whitby';
import { goodmanham } from './02-goodmanham';
import { hull } from './03-hull';
import { allChange } from './04-all-change';
import { york } from './05-york';
import { saxonCity } from './06-saxon-city';

/** Every chapter, in story order. Add new chapters here. */
export const chapters: Chapter[] = [prologue, whitby, goodmanham, hull, allChange, york, saxonCity];
