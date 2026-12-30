import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ProjectExplorer from '@/components/project-catalog/ProjectExplorer';

afterEach(cleanup);
describe('public project explorer', () => {
  it('finds recovered projects, combines filters and recovers from an empty result', () => {
    render(<ProjectExplorer />);
    expect(screen.getAllByRole('article')).toHaveLength(6);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search projects' }), { target: { value: 'COST-Bounds' } });
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'COST-Bounds' })).toHaveAttribute('href', 'https://finance-meta-landing.vercel.app/research/projects/qf-28-cost-bounds');
    fireEvent.change(screen.getByRole('combobox', { name: 'Collection' }), { target: { value: 'Program portfolio' } });
    expect(screen.queryAllByRole('article')).toHaveLength(0);
    expect(screen.getByText('No projects match these filters.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear search and filters' }));
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });
  it('expands records and keeps negative results distinct from unevaluated proposals', () => {
    render(<ProjectExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Show 12 more projects' }));
    expect(screen.getAllByRole('article')).toHaveLength(18);
    fireEvent.change(screen.getByRole('combobox', { name: 'Project status' }), { target: { value: 'Development results' } });
    expect(screen.getByRole('link', { name: 'FREM' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'FI-JEPA / FinanceJEPA' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'CALM-Trade' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(screen.getAllByRole('article')).toHaveLength(6);
  });
});
