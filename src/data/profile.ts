export interface SocialLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface ExperienceItem {
  role: string;
  org: string;
  location: string;
  dates: string;
  summary: string;
  highlights: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  dates: string;
  note?: string;
}

export const PROFILE = {
  name: 'Swathi Anil',
  role: 'Machine Learning Scientist & Computational Neuroscientist',
  affiliation: 'Postdoctoral Research Fellow at University College London (UCL)',
  location: 'London, UK',
  email: 'swathianil30@gmail.com',
  tagline:
    'I build probabilistic reinforcement-learning models, deep neural networks, and scalable scientific computing workflows to understand decision-making and biological computation.',
  shortBio:
    'Postdoctoral Research Fellow in Computational Psychiatry at University College London, formerly Visiting Researcher and Graduate Teaching Assistant at Imperial College London (Neural Reckoning Group) and PhD Candidate in Computational Neuroscience at the University of Freiburg.',
  links: [
    { label: 'GitHub', href: 'https://github.com/swathianil', external: true },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/swathi-anillink', external: true },
    { label: 'ORCID', href: 'https://orcid.org/0009-0004-5976-1717', external: true },
    { label: 'Email', href: 'mailto:swathianil30@gmail.com', external: false },
  ] as SocialLink[],
};

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'Postdoctoral Research Fellow',
    org: 'University College London (Computational Psychiatry)',
    location: 'London, UK',
    dates: 'Jun 2025 – Present',
    summary:
      'Reinforcement-learning models of sequential decision-making and affective state dynamics across neuroimaging and longitudinal smartphone cohorts.',
    highlights: [
      'Engineered Affective-RL-suite, a modular Python RL codebase (pytest, pre-commit, GitHub Actions CI) for joint choice-and-mood likelihood fitting and AIC/BIC model comparison.',
      'Built scalable Python workflows (NumPy, Numba, SciPy, Optuna) supporting 10M+ likelihood evaluations for model fitting and parameter recovery.',
      'Analysed longitudinal cohorts of ~10,000 participants on Yale’s The Happiness Project platform and redesigned calibrated two-armed Bernoulli bandit schedules.',
      'UK analytical lead across a ~250-participant multi-site collaboration (UCL, UC Berkeley, Swinburne, University of Heidelberg) with GDPR-compliant data pipelines.',
    ],
  },
  {
    role: 'Visiting Researcher & Graduate Teaching Assistant',
    org: 'Imperial College London (Neural Reckoning Group, EEE)',
    location: 'London, UK',
    dates: 'Jul 2023 – May 2025',
    summary:
      'Temporal multimodal fusion in PyTorch recurrent and spiking neural networks under Dr Dan F. M. Goodman; postgraduate ML teaching.',
    highlights: [
      'Benchmarked PyTorch RNNs and spiking neural networks on a naturalistic multisensory task, showing lightweight spatiotemporal fusion matches full RNNs (PLOS Computational Biology, 2025).',
      'Graduate Teaching Assistant for the MSc Applied Machine Learning module Neuroscience for Machine Learners.',
    ],
  },
  {
    role: 'Data Science Fellow',
    org: 'Pivigo (Science to Data Science — EPRI)',
    location: 'London, UK',
    dates: 'May 2024 – Jul 2024',
    summary:
      'End-to-end geospatial computer vision pipeline automating Land Use / Land Cover segmentation for US power-grid corridor siting.',
    highlights: [
      'Trained a TensorFlow/Keras U-Net with an ImageNet-pretrained ResNet-18 backbone and Jaccard loss for 17-class aerial-imagery segmentation.',
      'Achieved 94.5% pixel accuracy and 0.583 mIoU on the 1,068-tile LandCover.ai proxy benchmark and evaluated predictions across 3,398 held-out EPRI tiles using MLflow on AWS EC2.',
    ],
  },
  {
    role: 'Scientific Researcher (Computational Neuroscience)',
    org: 'University of Freiburg (University Medical Center)',
    location: 'Freiburg, Germany',
    dates: 'Jan 2020 – Aug 2023',
    summary:
      'Large-scale recurrent spiking network simulations of homeostatic plasticity and FAIR semantic knowledge modelling.',
    highlights: [
      'Ran parallel Python/NEST/OpenMPI simulations on SLURM HPC clusters establishing dose-dependent rTMS rewiring dynamics (PLOS Computational Biology, 2023).',
      'Co-authored a Springer LNCS ICADL 2023 study implementing a 15-property FAIR RDF/SPARQL schema in the Open Research Knowledge Graph across 600+ rTMS studies.',
    ],
  },
  {
    role: 'Scientific Researcher (Neurophysiology & Quantitative Analysis)',
    org: 'University of Göttingen (University Medical Center)',
    location: 'Göttingen, Germany',
    dates: 'Aug 2018 – Dec 2019',
    summary:
      'Automated neurophysiological data pipelines and robust statistical modelling of human cortical plasticity.',
    highlights: [
      'Automated physiological-data cleaning and extraction across 20–50 participant studies, cutting manual processing from ~10 hours per session batch to under 2 minutes (~300x speedup).',
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: 'PhD Candidate in Computational Neuroscience (Thesis Submitted)',
    institution: 'Faculty of Biology, Albert Ludwig University of Freiburg',
    location: 'Freiburg, Germany',
    dates: 'Jan 2021 – Expected Feb 2027',
    note: 'Dissertation: Homeostatic Structural Plasticity in Recurrent Neural Networks: A Mechanistic Account of Repetitive Transcranial Magnetic Stimulation. Public defence scheduled Feb 2027.',
  },
  {
    degree: 'MSc in Neuropsychology',
    institution: 'National Forensic Sciences University',
    location: 'Gandhinagar, India',
    dates: '2016 – 2018',
  },
  {
    degree: 'BSc in Physics, Chemistry and Mathematics',
    institution: 'Christ University',
    location: 'Bangalore, India',
    dates: '2012 – 2015',
  },
];

export const AWARDS = [
  {
    year: '2024',
    title: 'Winner, "Most VC-backable Project" — Imperial College × Google Cloud Hackathon',
    detail: 'Built Athena, a Next.js/TypeScript squad-matching prototype in 48 hours.',
  },
  {
    year: '2023',
    title: 'Landesgraduiertenförderung Doctoral Completion Fellowship',
    detail: 'Competitive German state fellowship, Albert Ludwig University of Freiburg.',
  },
  {
    year: '2023',
    title: 'Neuromatch Academy Deep Learning Summer School',
    detail: 'Applied Graph Neural Networks (BrainGNN) to hierarchical fMRI biomarker analysis.',
  },
  {
    year: '2022',
    title: 'Oxford Machine Learning Summer School (OxML)',
    detail: 'University of Oxford Deep Medicine & CIFAR — AI for Global Goals.',
  },
  {
    year: '2020',
    title: 'Invited Conference Talk — NEST Conference',
    detail: 'Homeostatic structural plasticity and repetitive transcranial magnetic stimulation.',
  },
];

export const FOCUS_AREAS = [
  {
    title: 'Machine Learning & RL',
    items: 'PyTorch (RNNs, Spiking NNs), TensorFlow/Keras (U-Net, ResNet-18), Probabilistic RL, Likelihood Fitting, Optuna',
  },
  {
    title: 'Scientific Computing',
    items: 'Python (NumPy, Numba, SciPy, Pandas), NEST Simulator, SLURM HPC / OpenMPI, Time-Series & Neuroimaging',
  },
  {
    title: 'Engineering & MLOps',
    items: 'AWS (EC2), MLflow, pytest, GitHub Actions CI, Geospatial (Raster/GeoJSON), RDF / SPARQL (ORKG)',
  },
];
