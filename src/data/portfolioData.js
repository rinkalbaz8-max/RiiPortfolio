import rawData from '../portfolio.json';
import v5Media from '../../scripts/v5-media.json';

export const assetUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
};

const WEB_META = {
  'sproute-web': {
    projectType: 'Independent Concept · Responsive Web',
    contribution: 'Brand Concept, UI Architecture, Frontend Engineering',
    technologies: ['HTML5', 'CSS Grid', 'Interactive Cart UI', 'Responsive Design'],
  },
  'nova-web': {
    projectType: 'Independent Concept · Studio Experience',
    contribution: 'Visual Direction, Layout System, Interactive Flows',
    technologies: ['HTML5', 'Editorial Grid', 'Lightbox Gallery', 'Responsive UI'],
  },
};

export function getPortfolioData() {
  const screeningMap = v5Media?.screening || {};
  const mobileMap = v5Media?.mobile || {};

  const projects = (rawData.projects || [])
    .filter((p) => p.enabled !== false && Array.isArray(p.media) && p.media.length > 0)
    .map((project) => {
      const normalizedMedia = project.media.map((item) => {
        const extra = screeningMap[item.src] || {};
        return {
          ...item,
          poster: item.poster || item.src,
          preview: item.preview || extra.preview || item.poster || item.src,
          previewTime: item.previewTime ?? extra.previewTime ?? 0,
        };
      });

      const webExtra = WEB_META[project.id] || {};
      const isValidDemo =
        typeof project.demo === 'string' &&
        (/^https?:\/\//i.test(project.demo) || /^demos\/[\w.-]+\.html$/.test(project.demo));

      return {
        ...project,
        media: normalizedMedia,
        mobilePreview: project.mobilePreview || mobileMap[project.id] || null,
        demoUrl: isValidDemo ? assetUrl(project.demo) : null,
        isLocalDemo: Boolean(project.demo && !/^https?:\/\//i.test(project.demo)),
        projectType: project.projectType || webExtra.projectType || project.tag,
        contribution:
          project.contribution ||
          webExtra.contribution ||
          'Creative Direction, Design & Production',
        technologies:
          project.technologies ||
          webExtra.technologies ||
          (project.group === 'web'
            ? ['HTML5', 'CSS3', 'JavaScript', 'Responsive Design']
            : []),
      };
    });

  const webProjects = projects.filter((p) => p.group === 'web');
  const motionProjects = projects.filter((p) => p.group === 'client' || p.group === 'motion');
  const designProjects = projects.filter((p) => p.group === 'design');

  const clips = motionProjects.flatMap((project) =>
    project.media
      .map((media, mediaIndex) => ({
        id: `${project.id}-${mediaIndex}`,
        project,
        media,
        mediaIndex,
      }))
      .filter((entry) => entry.media.type === 'video')
  );

  return {
    name: rawData.name || 'rinkal.zala',
    studio: rawData.studio || 'RiiDesign',
    email: rawData.email || 'rinkalbaz8@gmail.com',
    pricing: rawData.pricing || [],
    projects,
    webProjects,
    motionProjects,
    designProjects,
    clips,
  };
}
