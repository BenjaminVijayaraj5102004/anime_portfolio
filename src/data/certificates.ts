export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  issuerShort: string;
  recipient: string;
  issueDate: string;
  credentialId: string;
  verifyUrl: string;
  imageSrc: string;
  pdfSrc: string;
  secondaryPdfSrc?: string;
  secondaryPdfLabel?: string;
  highlights: string[];
  accentColor: string;
}

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'nvidia-llm',
    title: 'Building LLM Applications With Prompt Engineering',
    issuer: 'NVIDIA Deep Learning Institute',
    issuerShort: 'NVIDIA',
    recipient: 'Benjamin V',
    issueDate: 'April 4, 2025',
    credentialId: 'NvL-Woc1RY-W8tGxOq16jw',
    verifyUrl: 'https://learn.nvidia.com/certificates?id=NvL-Woc1RY-W8tGxOq16jw',
    imageSrc: '/certificates/nvidia-llm.png',
    pdfSrc: '/certificates/nvidia-llm.pdf',
    highlights: [
      'Certificate of Competency signed by Greg Estes, Vice President, NVIDIA',
      'Applied LLM application design, structured prompting & inference workflows',
    ],
    accentColor: '#76B900',
  },
  {
    id: 'aws-cloud',
    title: 'AWS Academy Graduate – Cloud Foundations',
    issuer: 'AWS Academy',
    issuerShort: 'AWS',
    recipient: 'BENJAMIN V 23BEC7152',
    issueDate: 'September 27, 2025',
    credentialId: 'Credly · 61HecxFI (20 hours)',
    verifyUrl: 'https://www.credly.com/go/61HecxFI',
    imageSrc: '/certificates/aws-cloud.png',
    pdfSrc: '/certificates/aws-cloud.pdf',
    highlights: [
      '20-hour Cloud Foundations graduate training badge',
      'Core compute, IAM security, networking, storage (S3) & serverless architecture',
    ],
    accentColor: '#FF9900',
  },
  {
    id: 'ibm-advanced-genai',
    title: 'Advanced Generative AI (CEGENAI1IN)',
    issuer: 'IBM Career Education Program',
    issuerShort: 'IBM CE',
    recipient: 'BENJAMIN V',
    issueDate: 'July 16, 2026',
    credentialId: '7924f7d23e704bfda09bb0096426d9a9',
    verifyUrl:
      'https://courses.ibmcep.cognitiveclass.ai/certificates/7924f7d23e704bfda09bb0096426d9a9',
    imageSrc: '/certificates/ibm-advanced-genai.png',
    pdfSrc: '/certificates/ibm-advanced-genai.pdf',
    secondaryPdfSrc: '/certificates/ibm-genai-cegenai1in.pdf',
    secondaryPdfLabel: 'Generative AI (CEGENAI1IN Variant PDF)',
    highlights: [
      'Powered by IBM Developer Skills Network (ibmcep.cognitiveclass.ai)',
      'Includes both Advanced Generative AI & CEGENAI1IN Generative AI certificate variants sharing the verified credential ID',
    ],
    accentColor: '#4B8FB8',
  },
  {
    id: 'ibm-ai-fundamentals',
    title: 'Artificial Intelligence Fundamentals',
    issuer: 'IBM SkillsBuild',
    issuerShort: 'IBM',
    recipient: 'Benjamin Vijayaraj',
    issueDate: 'February 26, 2025',
    credentialId: 'Credly · b0a1125d-178b-4efe-9d7d-e41f196996a8',
    verifyUrl:
      'https://www.credly.com/badges/b0a1125d-178b-4efe-9d7d-e41f196996a8',
    imageSrc: '/certificates/ibm-ai-fundamentals.png',
    pdfSrc: '/certificates/ibm-ai-fundamentals.pdf',
    highlights: [
      'Verified IBM SkillsBuild digital credential via Credly',
      'Machine learning foundations, neural architectures & applied AI systems',
    ],
    accentColor: '#4A936E',
  },
];
