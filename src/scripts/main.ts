import { initCompost } from './compost';
import { initScene } from './scene';
import { initDialogs } from './dialog';
import { initGreeting } from './greeting';
import { initContact } from './contact';

initGreeting();
initCompost();
initContact();
let scene: ReturnType<typeof initScene> = null;
const dialogs = initDialogs(() => scene);
scene = initScene((id, opener) => dialogs.open(id, opener));
