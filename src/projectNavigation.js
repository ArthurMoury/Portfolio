import { projects } from './data/portfolio';

export function projectFromLocation() {
  return projects.findIndex(project => location.hash === '#projeto-' + project.id);
}

export function setProjectLocation(index) {
  const hash = '#projeto-' + projects[index].id;
  if (location.hash === hash) return;
  if (projectFromLocation() >= 0) history.replaceState(history.state, '', hash);
  else history.pushState({ ...history.state, portfolioSheet: true }, '', hash);
}

export function leaveProject() {
  if (history.state?.portfolioSheet) history.back();
  else history.replaceState(history.state, '', '#projetos');
}
