import { Block, BlockType } from './types';

export interface Template {
  id: string;
  name: string;
  blocks: Block[];
}

export const TEMPLATES: Record<string, Template> = {
  blank: {
    id: 'blank',
    name: 'Blank Document',
    blocks: [
      { id: '1', type: BlockType.PARAGRAPH, content: '' }
    ]
  },
  resume: {
    id: 'resume',
    name: 'Resume',
    blocks: [
      { id: '1', type: BlockType.HEADING_1, content: 'John Doe' },
      { id: '2', type: BlockType.PARAGRAPH, content: 'john.doe@email.com | (555) 123-4567 | linkedin.com/in/johndoe' },
      
      { id: '3', type: BlockType.HEADING_2, content: 'Professional Summary' },
      { id: '4', type: BlockType.PARAGRAPH, content: 'Results-driven professional with 5+ years of experience in software development and team leadership. Proven track record of delivering high-quality solutions and mentoring junior developers.' },
      
      { id: '5', type: BlockType.HEADING_2, content: 'Experience' },
      { id: '6', type: BlockType.HEADING_3, content: 'Senior Developer | Tech Company Inc. (2021 - Present)' },
      { id: '7', type: BlockType.BULLET_LIST, content: 'Led development of customer-facing applications used by 100k+ users' },
      { id: '8', type: BlockType.BULLET_LIST, content: 'Improved system performance by 40% through optimization and refactoring' },
      { id: '9', type: BlockType.BULLET_LIST, content: 'Mentored 3 junior developers and conducted code reviews' },
      
      { id: '10', type: BlockType.HEADING_3, content: 'Developer | StartUp Co. (2019 - 2021)' },
      { id: '11', type: BlockType.BULLET_LIST, content: 'Built full-stack web applications using React and Node.js' },
      { id: '12', type: BlockType.BULLET_LIST, content: 'Collaborated with design and product teams on feature implementation' },
      
      { id: '13', type: BlockType.HEADING_2, content: 'Skills' },
      { id: '14', type: BlockType.BULLET_LIST, content: 'Languages: JavaScript, TypeScript, Python, SQL' },
      { id: '15', type: BlockType.BULLET_LIST, content: 'Frontend: React, Vue.js, CSS, Tailwind' },
      { id: '16', type: BlockType.BULLET_LIST, content: 'Backend: Node.js, Express, PostgreSQL, MongoDB' },
      { id: '17', type: BlockType.BULLET_LIST, content: 'Tools: Git, Docker, AWS, CI/CD' },
      
      { id: '18', type: BlockType.HEADING_2, content: 'Education' },
      { id: '19', type: BlockType.HEADING_3, content: 'Bachelor of Science in Computer Science' },
      { id: '20', type: BlockType.PARAGRAPH, content: 'University Name | Graduated 2019' },
    ]
  },
  report: {
    id: 'report',
    name: 'Business Report',
    blocks: [
      { id: '1', type: BlockType.HEADING_1, content: 'Quarterly Business Report' },
      { id: '2', type: BlockType.HEADING_2, content: 'Q4 2024 Performance Analysis' },
      { id: '3', type: BlockType.PARAGRAPH, content: 'Report Date: January 24, 2025' },
      
      { id: '4', type: BlockType.HEADING_2, content: 'Executive Summary' },
      { id: '5', type: BlockType.PARAGRAPH, content: 'This report provides a comprehensive overview of our business performance during the fourth quarter of 2024. Key metrics show a 15% increase in revenue compared to Q3, with improved operational efficiency across all departments.' },
      
      { id: '6', type: BlockType.HEADING_2, content: 'Key Findings' },
      { id: '7', type: BlockType.BULLET_LIST, content: 'Revenue Growth: 15% increase year-over-year' },
      { id: '8', type: BlockType.BULLET_LIST, content: 'Customer Acquisition: 2,345 new customers' },
      { id: '9', type: BlockType.BULLET_LIST, content: 'Market Share: Increased from 12% to 14%' },
      { id: '10', type: BlockType.BULLET_LIST, content: 'Employee Retention: 92% satisfaction rate' },
      
      { id: '11', type: BlockType.HEADING_2, content: 'Financial Overview' },
      { id: '12', type: BlockType.HEADING_3, content: 'Revenue Metrics' },
      { id: '13', type: BlockType.BULLET_LIST, content: 'Total Revenue: $2.5M' },
      { id: '14', type: BlockType.BULLET_LIST, content: 'Operating Margin: 28%' },
      { id: '15', type: BlockType.BULLET_LIST, content: 'Net Profit: $700k' },
      
      { id: '16', type: BlockType.HEADING_2, content: 'Strategic Initiatives' },
      { id: '17', type: BlockType.HEADING_3, content: 'Q1 2025 Goals' },
      { id: '18', type: BlockType.NUMBERED_LIST, content: 'Expand into 3 new markets' },
      { id: '19', type: BlockType.NUMBERED_LIST, content: 'Launch new product line' },
      { id: '20', type: BlockType.NUMBERED_LIST, content: 'Increase marketing budget by 25%' },
      
      { id: '21', type: BlockType.HEADING_2, content: 'Conclusion' },
      { id: '22', type: BlockType.PARAGRAPH, content: 'The strong performance in Q4 positions us well for continued growth in 2025. By executing on our strategic initiatives and maintaining our focus on customer satisfaction, we are confident in achieving our ambitious targets.' },
    ]
  },
  academic: {
    id: 'academic',
    name: 'Academic Paper',
    blocks: [
      { id: '1', type: BlockType.HEADING_1, content: 'The Impact of Artificial Intelligence on Modern Education Systems' },
      { id: '2', type: BlockType.PARAGRAPH, content: 'Author Name\nUniversity Name\nJanuary 24, 2025' },
      
      { id: '3', type: BlockType.HEADING_2, content: 'Abstract' },
      { id: '4', type: BlockType.PARAGRAPH, content: 'This paper examines the transformative impact of artificial intelligence on educational institutions worldwide. Through a comprehensive literature review and case studies, we demonstrate how AI technologies are reshaping pedagogical approaches, student engagement, and institutional efficiency. Our findings suggest that strategic implementation of AI systems can enhance learning outcomes while raising important considerations about equity and accessibility.' },
      
      { id: '5', type: BlockType.HEADING_2, content: '1. Introduction' },
      { id: '6', type: BlockType.PARAGRAPH, content: 'The integration of artificial intelligence into educational systems represents one of the most significant developments in contemporary pedagogy (Smith, 2023). This transformation extends beyond simple technological adoption; it fundamentally challenges traditional assumptions about knowledge transfer and student learning.' },
      
      { id: '7', type: BlockType.HEADING_2, content: '2. Literature Review' },
      { id: '8', type: BlockType.HEADING_3, content: '2.1 Historical Context' },
      { id: '9', type: BlockType.PARAGRAPH, content: 'Educational technology has evolved significantly over the past two decades, from basic learning management systems to sophisticated AI-powered tutoring platforms.' },
      
      { id: '10', type: BlockType.HEADING_3, content: '2.2 Current Applications' },
      { id: '11', type: BlockType.BULLET_LIST, content: 'Personalized learning pathways' },
      { id: '12', type: BlockType.BULLET_LIST, content: 'Automated grading and feedback systems' },
      { id: '13', type: BlockType.BULLET_LIST, content: 'Intelligent tutoring systems' },
      { id: '14', type: BlockType.BULLET_LIST, content: 'Predictive analytics for student success' },
      
      { id: '15', type: BlockType.HEADING_2, content: '3. Methodology' },
      { id: '16', type: BlockType.PARAGRAPH, content: 'This study employs a mixed-methods approach, combining quantitative data analysis with qualitative interviews. Data was collected from 15 educational institutions across three continents.' },
      
      { id: '17', type: BlockType.HEADING_2, content: '4. Findings and Analysis' },
      { id: '18', type: BlockType.PARAGRAPH, content: 'Our analysis reveals significant improvements in student engagement metrics and learning outcomes in institutions with robust AI integration strategies.' },
      
      { id: '19', type: BlockType.HEADING_2, content: '5. Conclusion' },
      { id: '20', type: BlockType.PARAGRAPH, content: 'The evidence presented in this paper demonstrates that AI technologies, when thoughtfully implemented, can enhance educational effectiveness. However, success requires careful consideration of ethical implications and equitable access.' },
      
      { id: '21', type: BlockType.HEADING_2, content: 'References' },
      { id: '22', type: BlockType.BULLET_LIST, content: 'Smith, J. (2023). Artificial Intelligence in Education. Journal of Educational Technology.' },
      { id: '23', type: BlockType.BULLET_LIST, content: 'Johnson, M. (2024). Pedagogical Approaches in the AI Era. International Review of Education.' },
    ]
  }
};
