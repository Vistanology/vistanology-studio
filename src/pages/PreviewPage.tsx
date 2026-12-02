import { Link, useParams } from 'react-router-dom';
import { GeneratedSite } from '../components/GeneratedSite';
import { Seo } from '../components/Seo';
import { getProject } from '../lib/projects';

export function PreviewPage() {
  const { projectId = '' } = useParams();
  const project = getProject(projectId);

  if (!project) {
    return (
      <div className="editor-not-found">
        <h1>Prévia indisponível.</h1>
        <p>O projeto não foi encontrado neste navegador.</p>
        <Link className="button button--primary" to="/medical">Voltar ao Medical Studio</Link>
      </div>
    );
  }

  return (
    <>
      <Seo title={`${project.profile.doctorName} — ${project.profile.specialty}`} description={project.content.heroDescription} path={`/preview/${project.id}`} noIndex />
      <GeneratedSite project={project} embedded />
    </>
  );
}
