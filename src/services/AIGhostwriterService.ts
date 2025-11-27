import fs from 'fs/promises';
import path from 'path';
import { CustomOptions, SteeringRules } from '../models';
import { Logger } from '../utils/logger';

const logger = new Logger('AIGhostwriterService');

export class AIGhostwriterService {
  private steeringRules: SteeringRules | null = null;

  constructor() {
    this.loadSteeringRules();
  }

  async generateHTML(prompt: string, theme: string): Promise<string> {
    const template = this.getHTMLTemplate(theme);
    const content = await this.generateContent(prompt, 'spooky');
    
    let html = template
      .replace('{{TITLE}}', content.title)
      .replace('{{DESCRIPTION}}', content.description)
      .replace('{{CONTENT}}', content.body);

    if (this.steeringRules) {
      html = this.applySteeringRules(html, this.steeringRules);
    }

    return html;
  }

  async generateCSS(theme: string, options: CustomOptions): Promise<string> {
    let css = '';

    switch (theme) {
      case 'geocities':
        css = this.generateGeocitiesCSS(options);
        break;
      case 'bbs':
        css = this.generateBBSCSS(options);
        break;
      case 'neon':
        css = this.generateNeonCSS(options);
        break;
      default:
        css = this.generateGeocitiesCSS(options);
    }

    if (this.steeringRules) {
      css = this.applySteeringRules(css, this.steeringRules);
    }

    return css;
  }

  async generateJavaScript(theme: string): Promise<string> {
    const js = `
// PhantomForge Generated Script
(function() {
  'use strict';
  
  // Spooky animations
  function initAnimations() {
    const elements = document.querySelectorAll('.animate');
    elements.forEach(el => {
      el.style.opacity = '0';
      setTimeout(() => {
        el.style.transition = 'opacity 1s ease-in';
        el.style.opacity = '1';
      }, 100);
    });
  }

  // Theme-specific effects
  function initThemeEffects() {
    const theme = '${theme}';
    
    if (theme === 'geocities') {
      // Add sparkle cursor effect
      document.addEventListener('mousemove', (e) => {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        sparkle.style.left = e.pageX + 'px';
        sparkle.style.top = e.pageY + 'px';
        document.body.appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 1000);
      });
    }
    
    if (theme === 'bbs') {
      // Add terminal cursor blink
      const cursor = document.querySelector('.cursor');
      if (cursor) {
        setInterval(() => {
          cursor.style.opacity = cursor.style.opacity === '0' ? '1' : '0';
        }, 500);
      }
    }
    
    if (theme === 'neon') {
      // Add neon flicker effect
      const neonElements = document.querySelectorAll('.neon');
      neonElements.forEach(el => {
        setInterval(() => {
          el.style.opacity = Math.random() > 0.9 ? '0.8' : '1';
        }, 100);
      });
    }
  }

  // Initialize on load
  document.addEventListener('DOMContentLoaded', () => {
    initAnimations();
    initThemeEffects();
  });
})();
`;

    // Check file size limit (50KB)
    const sizeInBytes = Buffer.byteLength(js, 'utf8');
    if (sizeInBytes > 51200) {
      logger.warn('JavaScript exceeds 50KB limit, truncating...');
      return js.substring(0, 51200);
    }

    return js;
  }

  async generateContent(prompt: string, tone: string): Promise<any> {
    // Simple content generation based on prompt
    const words = prompt.split(' ');
    const title = words.slice(0, 5).join(' ');
    
    return {
      title: title || 'Haunted Microsite',
      description: prompt,
      body: `
        <div class="hero">
          <h1 class="animate">${title}</h1>
          <p class="tagline animate">${prompt}</p>
        </div>
        <div class="content">
          <section class="animate">
            <h2>Welcome to the Shadows</h2>
            <p>Step into a realm where ${prompt.toLowerCase()}. This haunted space exists between the digital and the ethereal.</p>
          </section>
          <section class="animate">
            <h2>Features</h2>
            <ul>
              <li>Authentic retro aesthetics</li>
              <li>Spooky atmosphere</li>
              <li>Interactive elements</li>
            </ul>
          </section>
          <section class="animate">
            <h2>Enter if You Dare</h2>
            <p>This microsite was conjured from the depths of PhantomForge, where old web spirits meet modern technology.</p>
          </section>
        </div>
      `
    };
  }

  applySteeringRules(code: string, rules: SteeringRules): string {
    // Apply voice rules
    if (rules.voice) {
      // Ensure spooky tone is maintained
      // This is a simplified implementation
    }

    // Apply structure rules
    if (rules.structure) {
      // Ensure utility-first CSS approach
      // This is a simplified implementation
    }

    return code;
  }

  private getHTMLTemplate(theme: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="{{DESCRIPTION}}">
  <title>{{TITLE}}</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body class="theme-${theme}">
  {{CONTENT}}
  <footer>
    <p>Generated by PhantomForge 👻</p>
  </footer>
  <script src="script.js"></script>
</body>
</html>`;
  }

  private generateGeocitiesCSS(options: CustomOptions): string {
    const primaryColor = options.primaryColor || '#FF00FF';
    const secondaryColor = options.secondaryColor || '#00FFFF';

    return `
/* Geocities Theme */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Comic Sans MS', cursive, sans-serif;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23000" width="100" height="100"/><circle fill="${primaryColor}" cx="50" cy="50" r="2"/></svg>');
  color: ${primaryColor};
  padding: 20px;
}

h1 {
  text-align: center;
  font-size: 3em;
  text-shadow: 2px 2px ${secondaryColor};
  animation: rainbow 3s infinite;
}

@keyframes rainbow {
  0% { color: red; }
  16% { color: orange; }
  33% { color: yellow; }
  50% { color: green; }
  66% { color: blue; }
  83% { color: indigo; }
  100% { color: violet; }
}

.hero {
  text-align: center;
  padding: 40px;
  border: 5px dashed ${primaryColor};
  margin: 20px 0;
  background: rgba(0, 0, 0, 0.8);
}

.content {
  max-width: 800px;
  margin: 0 auto;
}

section {
  background: rgba(0, 0, 0, 0.9);
  border: 3px solid ${secondaryColor};
  padding: 20px;
  margin: 20px 0;
}

h2 {
  color: ${secondaryColor};
  text-decoration: underline;
}

ul {
  list-style: none;
  padding-left: 20px;
}

li:before {
  content: "★ ";
  color: ${primaryColor};
}

footer {
  text-align: center;
  margin-top: 40px;
  padding: 20px;
  border-top: 3px solid ${primaryColor};
}

.sparkle {
  position: absolute;
  width: 10px;
  height: 10px;
  background: ${primaryColor};
  border-radius: 50%;
  pointer-events: none;
  animation: sparkle-fade 1s ease-out;
}

@keyframes sparkle-fade {
  to {
    opacity: 0;
    transform: scale(0);
  }
}
`;
  }

  private generateBBSCSS(options: CustomOptions): string {
    const primaryColor = options.primaryColor || '#00FF00';

    return `
/* BBS ANSI Theme */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Courier New', monospace;
  background: #000;
  color: ${primaryColor};
  padding: 20px;
  line-height: 1.6;
}

h1 {
  text-align: center;
  font-size: 2em;
  border: 2px solid ${primaryColor};
  padding: 10px;
  margin: 20px 0;
}

h1:before,
h1:after {
  content: "═══════════════════════════════════════";
  display: block;
  color: ${primaryColor};
}

.hero {
  text-align: center;
  padding: 20px;
  border: 1px solid ${primaryColor};
  margin: 20px 0;
}

.content {
  max-width: 800px;
  margin: 0 auto;
}

section {
  border: 1px solid ${primaryColor};
  padding: 15px;
  margin: 15px 0;
}

h2 {
  color: #FFFF00;
  text-decoration: none;
}

h2:before {
  content: "► ";
}

ul {
  list-style: none;
  padding-left: 20px;
}

li:before {
  content: "• ";
  color: #00FFFF;
}

footer {
  text-align: center;
  margin-top: 40px;
  padding: 20px;
  border-top: 1px solid ${primaryColor};
}

.cursor {
  display: inline-block;
  width: 10px;
  height: 20px;
  background: ${primaryColor};
  animation: blink 1s infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}
`;
  }

  private generateNeonCSS(options: CustomOptions): string {
    const primaryColor = options.primaryColor || '#FF00FF';
    const secondaryColor = options.secondaryColor || '#00FFFF';

    return `
/* 90s Neon Theme */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Arial', sans-serif;
  background: linear-gradient(135deg, #1a0033 0%, #330066 100%);
  color: #fff;
  padding: 20px;
}

h1 {
  text-align: center;
  font-size: 3.5em;
  color: ${primaryColor};
  text-shadow: 
    0 0 10px ${primaryColor},
    0 0 20px ${primaryColor},
    0 0 30px ${primaryColor},
    0 0 40px ${secondaryColor};
  animation: neon-glow 2s ease-in-out infinite alternate;
}

@keyframes neon-glow {
  from {
    text-shadow: 
      0 0 10px ${primaryColor},
      0 0 20px ${primaryColor},
      0 0 30px ${primaryColor},
      0 0 40px ${secondaryColor};
  }
  to {
    text-shadow: 
      0 0 20px ${primaryColor},
      0 0 30px ${primaryColor},
      0 0 40px ${primaryColor},
      0 0 50px ${secondaryColor},
      0 0 60px ${secondaryColor};
  }
}

.hero {
  text-align: center;
  padding: 60px 20px;
  background: rgba(0, 0, 0, 0.5);
  border: 2px solid ${primaryColor};
  box-shadow: 0 0 20px ${primaryColor};
  margin: 20px 0;
}

.tagline {
  font-size: 1.5em;
  color: ${secondaryColor};
  text-shadow: 0 0 10px ${secondaryColor};
}

.content {
  max-width: 900px;
  margin: 0 auto;
}

section {
  background: rgba(0, 0, 0, 0.7);
  border: 2px solid ${secondaryColor};
  box-shadow: 0 0 15px ${secondaryColor};
  padding: 30px;
  margin: 30px 0;
  border-radius: 10px;
}

h2 {
  color: ${secondaryColor};
  text-shadow: 0 0 10px ${secondaryColor};
  font-size: 2em;
  margin-bottom: 15px;
}

ul {
  list-style: none;
  padding-left: 20px;
}

li {
  margin: 10px 0;
  color: ${primaryColor};
}

li:before {
  content: "▸ ";
  color: ${secondaryColor};
  text-shadow: 0 0 5px ${secondaryColor};
}

footer {
  text-align: center;
  margin-top: 60px;
  padding: 30px;
  border-top: 2px solid ${primaryColor};
  box-shadow: 0 -5px 20px ${primaryColor};
}

.neon {
  animation: neon-flicker 0.1s infinite;
}

@keyframes neon-flicker {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.95;
  }
}

.animate {
  opacity: 0;
  animation: fade-in 1s ease-in forwards;
}

@keyframes fade-in {
  to {
    opacity: 1;
  }
}
`;
  }

  private async loadSteeringRules(): Promise<void> {
    try {
      const voicePath = path.join(process.cwd(), '.kiro', 'steering', 'voice.md');
      const structurePath = path.join(process.cwd(), '.kiro', 'steering', 'structure.md');

      // Load steering rules if they exist
      // This is a simplified implementation
      this.steeringRules = {
        voice: {
          tone: 'spooky',
          sentenceLength: 'short',
          vocabulary: ['haunted', 'spooky', 'ethereal', 'shadows']
        },
        structure: {
          cssApproach: 'utility-first',
          fileOrganization: 'modular',
          namingConvention: 'kebab-case',
          maxFileSize: 51200
        }
      };

      logger.info('Steering rules loaded');
    } catch (error) {
      logger.warn('Could not load steering rules, using defaults');
    }
  }
}
