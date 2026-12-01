import { send } from './backend';

export async function undo() {
  await send('undo');
}
export async function redo() {
  await send('redo');
}
