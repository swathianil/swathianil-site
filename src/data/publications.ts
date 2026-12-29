import type { VisualType } from '../components/VisualThumb.astro';

export type PublicationCategory = 'journal' | 'conference' | 'abstract' | 'manuscript';

export interface Publication {
  id: string;
  title: string;
  authors: string[];
  highlightAuthor: string;
  venue: string;
  year: number;
  category: PublicationCategory;
  summary: string;
  visual?: VisualType;
  doi?: string;
  url?: string;
  codeUrl?: string;
  projectSlug?: string;
  writingSlug?: string;
  featured?: boolean;
  bibtex?: string;
}

export const PUBLICATIONS: Publication[] = [
  {
    id: 'plos-2025-multisensory',
    title: 'Fusing multisensory signals across channels and time',
    authors: ['Anil S', 'Goodman DFM', 'Ghosh M'],
    highlightAuthor: 'Anil S',
    venue: 'PLOS Computational Biology, 21(6): e1013125',
    year: 2025,
    category: 'journal',
    visual: 'multisensory',
    featured: true,
    summary:
      'Introduces a naturalistic temporal multisensory task and shows in PyTorch that lightweight spatiotemporal fusion architectures match full recurrent neural networks.',
    doi: '10.1371/journal.pcbi.1013125',
    url: 'https://doi.org/10.1371/journal.pcbi.1013125',
    codeUrl: 'https://github.com/swathianil/Temporal_Nonlinear_fusion',
    projectSlug: 'temporal-nonlinear-fusion',
    writingSlug: 'fusing-multisensory-signals-notes',
    bibtex: `@article{anil2025fusing,
  author  = {Anil, Swathi and Goodman, Dan F. M. and Ghosh, Marcus},
  title   = {Fusing multisensory signals across channels and time},
  journal = {PLOS Computational Biology},
  year    = {2025},
  volume  = {21},
  number  = {6},
  pages   = {e1013125},
  doi     = {10.1371/journal.pcbi.1013125}
}`,
  },
  {
    id: 'plos-2023-rtms',
    title:
      'Repetitive transcranial magnetic stimulation (rTMS) triggers dose-dependent homeostatic rewiring in recurrent neuronal networks',
    authors: ['Anil S', 'Lu H', 'Rotter S', 'Vlachos A'],
    highlightAuthor: 'Anil S',
    venue: 'PLOS Computational Biology, 19(11): e1011027',
    year: 2023,
    category: 'journal',
    visual: 'rtms',
    featured: true,
    summary:
      'Large-scale recurrent spiking network simulations showing how stimulation intensity and duration drive dose-dependent homeostatic structural rewiring.',
    doi: '10.1371/journal.pcbi.1011027',
    url: 'https://doi.org/10.1371/journal.pcbi.1011027',
    codeUrl: 'https://github.com/swathianil/homeostatic_structural_plasticity_rTMS',
    projectSlug: 'homeostatic-plasticity-rtms',
    bibtex: `@article{anil2023rtms,
  author  = {Anil, Swathi and Lu, Han and Rotter, Stefan and Vlachos, Andreas},
  title   = {Repetitive transcranial magnetic stimulation (rTMS) triggers dose-dependent homeostatic rewiring in recurrent neuronal networks},
  journal = {PLOS Computational Biology},
  year    = {2023},
  volume  = {19},
  number  = {11},
  pages   = {e1011027},
  doi     = {10.1371/journal.pcbi.1011027}
}`,
  },
  {
    id: 'icadl-2023-orkg',
    title:
      'Toward Semantic Publishing in Non-invasive Brain Stimulation: A Comprehensive Analysis of rTMS Studies',
    authors: ['Anil S*', "D'Souza J*"],
    highlightAuthor: 'Anil S*',
    venue: 'ICADL 2023, Lecture Notes in Computer Science, vol. 14458, Springer (co-first author)',
    year: 2023,
    category: 'conference',
    visual: 'semantic',
    featured: true,
    summary:
      'Implements a 15-property FAIR RDF/SPARQL template in the Open Research Knowledge Graph across 600+ rTMS studies to expose metadata heterogeneity.',
    doi: '10.1007/978-981-99-8088-8_12',
    url: 'https://doi.org/10.1007/978-981-99-8088-8_12',
    codeUrl: 'https://github.com/swathianil/ORKG',
    bibtex: `@inproceedings{anil2023semantic,
  author    = {Anil, Swathi and D'Souza, Jennifer},
  title     = {Toward Semantic Publishing in Non-invasive Brain Stimulation: A Comprehensive Analysis of rTMS Studies},
  booktitle = {Leveraging Generative Intelligence in Digital Libraries: Towards Human-Machine Collaboration (ICADL 2023)},
  series    = {Lecture Notes in Computer Science},
  volume    = {14458},
  publisher = {Springer},
  year      = {2023},
  doi       = {10.1007/978-981-99-8088-8_12}
}`,
  },
  {
    id: 'clinph-2022-tbs',
    title: 'Tu-165. Theta Burst Stimulation with Varying Stimulus Pulse Durations and Directions',
    authors: ['Anil S', 'Soltaninejad Z', 'Neef A', 'Antal A', 'Paulus W'],
    highlightAuthor: 'Anil S',
    venue: 'Clinical Neurophysiology, 141',
    year: 2022,
    category: 'abstract',
    summary:
      'Conference abstract investigating how theta burst stimulation pulse duration and current direction shape motor cortex aftereffects.',
    doi: '10.1016/j.clinph.2022.07.069',
    url: 'https://doi.org/10.1016/j.clinph.2022.07.069',
  },
  {
    id: 'clinph-2020-pulse-energy',
    title: 'P260 Increasing Pulse Energy of 5Hz rTMS Improves Its Efficacy in Inducing Excitatory Aftereffects',
    authors: ['Halawa I', 'Reichert K', 'Anil S', 'Sommer M', 'Paulus W'],
    highlightAuthor: 'Anil S',
    venue: 'Clinical Neurophysiology, 131(4)',
    year: 2020,
    category: 'abstract',
    summary:
      'Conference abstract evaluating higher pulse energy in 5 Hz rTMS protocols for inducing excitatory cortical aftereffects.',
    doi: '10.1016/j.clinph.2019.12.370',
    url: 'https://doi.org/10.1016/j.clinph.2019.12.370',
  },
  {
    id: 'tbs-in-prep',
    title: 'Pulse characteristics influence aftereffects of theta burst stimulation in motor cortex',
    authors: ['Anil S*', 'Soltaninejad Z*', 'Sommer M', 'Antal A', 'Peterchev AV', 'Paulus W'],
    highlightAuthor: 'Anil S*',
    venue: 'Manuscript in preparation (equal first author)',
    year: 2026,
    category: 'manuscript',
    summary:
      'Quantifies how stimulus pulse width and current direction modulate plasticity aftereffects in human motor cortex.',
  },
];

export const CATEGORY_LABELS: Record<PublicationCategory, string> = {
  journal: 'Journal Article',
  conference: 'Conference Proceedings',
  abstract: 'Published Abstract',
  manuscript: 'In Preparation',
};
