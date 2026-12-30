import { useId, useMemo, useState } from 'react';
import catalog from './public-project-catalog.json';
import './project-explorer.css';

const origin = import.meta.env.VITE_FINANCEMETA_URL || 'https://finance-meta-landing.vercel.app';
const collections = [...new Set(catalog.records.map(record => record.collection))];
const statuses = [...new Set(catalog.records.map(record => record.status))].sort();

export default function ProjectExplorer() {
  const id = useId();
  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState('');
  const [status, setStatus] = useState('');
  const [limit, setLimit] = useState(6);
  const results = useMemo(() => {
    const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    return catalog.records.filter(record =>
      (!collection || record.collection === collection) && (!status || record.status === status) &&
      terms.every(term => [record.title, record.summary, record.topic, record.collection, record.status, ...record.tags].join(' ').toLocaleLowerCase().includes(term)));
  }, [query, collection, status]);
  function reset() { setQuery(''); setCollection(''); setStatus(''); setLimit(6); }

  return <div className="project-explorer">
    <p className="project-catalog-intro">{catalog.researchRecords} research and tool records. {catalog.programRecords} related program plans. Explore the question and its current status; these are not counts of completed studies.</p>
    <div className="project-catalog-filters">
      <label className="project-catalog-search"><span>Search projects</span><input type="search" maxLength={300} value={query} placeholder="Name, question or topic" onChange={event => { setQuery(event.target.value); setLimit(12); }} /></label>
      <label><span id={`${id}-collection`}>Collection</span><select aria-labelledby={`${id}-collection`} value={collection} onChange={event => { setCollection(event.target.value); setLimit(12); }}><option value="">All collections</option>{collections.map(value => <option key={value}>{value}</option>)}</select></label>
      <label><span id={`${id}-status`}>Project status</span><select aria-labelledby={`${id}-status`} value={status} onChange={event => { setStatus(event.target.value); setLimit(12); }}><option value="">All statuses</option>{statuses.map(value => <option key={value}>{value}</option>)}</select></label>
      <button className="project-catalog-reset" type="button" onClick={reset}>Reset filters</button>
    </div>
    <div className="project-catalog-meta"><p role="status" aria-live="polite">Showing {Math.min(limit, results.length)} of {results.length} matching records</p><span>Updated 26 December 2026</span></div>
    {results.length ? <div className="project-catalog-grid">{results.slice(0, limit).map(record => <article className="project-catalog-card" key={record.id}>
      <div className="project-catalog-card-top"><span>{record.collection}</span><span className="project-catalog-status">{record.status}</span></div>
      <p className="project-catalog-topic">{record.topic}</p><h3><a href={`${origin}${record.href}`}>{record.title}</a></h3><p className="project-catalog-summary">{record.summary}</p>
      <a className="project-catalog-open" href={`${origin}${record.href}`} aria-label={`Read ${record.title} project record`}>Read project record <span aria-hidden="true">↗</span></a>
    </article>)}</div> : <div className="project-catalog-empty"><h3>No projects match these filters.</h3><p>Try a broader question, or clear the filters to explore every record.</p><button type="button" onClick={reset}>Clear search and filters</button></div>}
    <div className="project-catalog-actions">{results.length > limit && <button className="project-catalog-more" type="button" onClick={() => setLimit(value => value + 12)}>Show {Math.min(12, results.length - limit)} more projects</button>}<a href={`${origin}/projects`}>Open the complete FinanceMeta catalog <span aria-hidden="true">↗</span></a></div>
  </div>;
}
