import {cache} from 'react';import {readFile} from 'node:fs/promises';import {join} from 'node:path';import type {AppUser} from './types';
export const getCurrentUser=cache(async():Promise<AppUser>=>JSON.parse(await readFile(join(process.cwd(),'local-data/profile.json'),'utf8')));
export const requireUser=getCurrentUser;export async function hasFreshReauthentication(){return true;}
