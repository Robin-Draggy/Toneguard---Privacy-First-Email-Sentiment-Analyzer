// ToneGuard - Complete Implementation
class ToneGuard {
    constructor() {
        this.toxicityModel = null;
        this.isModelLoaded = false;
        this.init();
    }

    async init() {
        this.bindEvents();
        await this.loadModels();
        this.setupInputListener();
    }

    bindEvents() {
        document.getElementById('clearBtn').addEventListener('click', () => {
            document.getElementById('emailInput').value = '';
            this.updateAnalysis('');
        });

        document.getElementById('downloadReport').addEventListener('click', (e) => {
            e.preventDefault();
            this.downloadPDFReport();
        });

        // Tone badge click handlers
        document.querySelectorAll('.tone-badge').forEach(badge => {
            badge.addEventListener('click', () => {
                const tone = badge.dataset.tone;
                this.suggestRewrite(tone);
            });
        });
    }

    async loadModels() {
        const loadingIndicator = document.getElementById('loadingIndicator');
        try {
            console.log('Loading toxicity model...');
            // Load toxicity model (minimal version for speed)
            this.toxicityModel = await toxicity.load(0.7, ['toxicity']);
            this.isModelLoaded = true;
            loadingIndicator.style.display = 'none';
            document.getElementById('analysisResults').style.display = 'block';
            
            // Trigger initial analysis
            const initialText = document.getElementById('emailInput').value;
            if (initialText) this.updateAnalysis(initialText);
        } catch (error) {
            console.error('Model loading error:', error);
            loadingIndicator.innerHTML = '<div style="color:red;">⚠️ Failed to load AI model. Please refresh the page.</div>';
        }
    }

    setupInputListener() {
        const textarea = document.getElementById('emailInput');
        let debounceTimer;
        
        textarea.addEventListener('input', (e) => {
            const text = e.target.value;
            
            // Update character and word count
            const charCount = text.length;
            const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
            document.getElementById('charCount').innerHTML = `${charCount} characters`;
            document.getElementById('wordCount').innerHTML = `${wordCount} words`;
            
            // Debounce analysis for performance
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                this.updateAnalysis(text);
            }, 500);
        });
    }

    async updateAnalysis(text) {
        if (!this.isModelLoaded || !text.trim()) {
            if (!text.trim()) {
                document.getElementById('analysisResults').style.display = 'none';
            }
            return;
        }

        document.getElementById('analysisResults').style.display = 'block';

        // Run sentiment analysis (simplified but effective)
        const sentiment = this.analyzeSentiment(text);
        this.updateSentimentUI(sentiment);

        // Run toxicity detection
        await this.updateToxicityUI(text);

        // Update tone assessment
        this.updateToneUI(sentiment, text);

        // Generate suggestions
        this.generateSuggestions(sentiment, text);
    }

    analyzeSentiment(text) {
        // Rule-based sentiment analysis (fast, local, no model needed)
        const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'happy', 'pleased', 'thanks', 'thank', 'appreciate', 'love', 'best', 'awesome'];
        const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'wrong', 'mistake', 'angry', 'upset', 'frustrated', 'hate', 'disappointed', 'fail', 'issue', 'problem', 'error'];
        
        const lowerText = text.toLowerCase();
        let positiveScore = 0;
        let negativeScore = 0;
        
        positiveWords.forEach(word => {
            const regex = new RegExp(`\\b${word}\\b`, 'gi');
            const matches = lowerText.match(regex);
            if (matches) positiveScore += matches.length;
        });
        
        negativeWords.forEach(word => {
            const regex = new RegExp(`\\b${word}\\b`, 'gi');
            const matches = lowerText.match(regex);
            if (matches) negativeScore += matches.length;
        });
        
        // Check for exclamation marks and caps
        const exclamationCount = (text.match(/!/g) || []).length;
        const capsCount = (text.match(/[A-Z]{3,}/g) || []).length;
        
        let score = 0; // -1 to 1
        const total = positiveScore + negativeScore;
        if (total > 0) {
            score = (positiveScore - negativeScore) / total;
        }
        
        // Adjust for intensity
        if (exclamationCount > 2) score *= 1.2;
        if (capsCount > 0) score *= 0.8;
        
        // Clamp between -1 and 1
        score = Math.max(-1, Math.min(1, score));
        
        return {
            score: score,
            label: score > 0.2 ? 'Positive' : score < -0.2 ? 'Negative' : 'Neutral',
            confidence: Math.abs(score)
        };
    }

    updateSentimentUI(sentiment) {
        const fillWidth = ((sentiment.score + 1) / 2) * 100;
        document.getElementById('sentimentFill').style.width = `${fillWidth}%`;
        
        let scoreText = '';
        let emoji = '';
        if (sentiment.label === 'Positive') {
            scoreText = `😊 Positive (${(sentiment.confidence * 100).toFixed(0)}% confident)`;
            emoji = '🎉';
        } else if (sentiment.label === 'Negative') {
            scoreText = `😠 Negative (${(sentiment.confidence * 100).toFixed(0)}% confident)`;
            emoji = '⚠️';
        } else {
            scoreText = `😐 Neutral (${(sentiment.confidence * 100).toFixed(0)}% confident)`;
            emoji = '🤔';
        }
        
        document.getElementById('sentimentScore').innerHTML = `${emoji} ${scoreText}`;
    }

    async updateToxicityUI(text) {
        try {
            const predictions = await this.toxicityModel.classify([text]);
            const toxicityPrediction = predictions[0];
            
            if (toxicityPrediction && toxicityPrediction.results[0]) {
                const toxicityScore = toxicityPrediction.results[0].probabilities[1];
                const toxicityPercent = toxicityScore * 100;
                
                document.getElementById('toxicityBar').style.width = `${toxicityPercent}%`;
                
                const warningDiv = document.getElementById('toxicityWarning');
                if (toxicityScore > 0.7) {
                    warningDiv.innerHTML = '🚨 High toxicity detected! Consider rephrasing this message.';
                    warningDiv.className = 'warning-message warning-high';
                } else if (toxicityScore > 0.4) {
                    warningDiv.innerHTML = '⚠️ Moderate toxicity. Your message might be perceived as aggressive.';
                    warningDiv.className = 'warning-message warning-medium';
                } else {
                    warningDiv.innerHTML = '✅ No significant toxicity detected.';
                    warningDiv.className = 'warning-message';
                }
            }
        } catch (error) {
            console.error('Toxicity detection error:', error);
        }
    }

    updateToneUI(sentiment, text) {
        const badges = document.querySelectorAll('.tone-badge');
        let tone = 'neutral';
        
        // Detect tone based on language patterns
        const lowerText = text.toLowerCase();
        const professionalWords = ['regarding', 'furthermore', 'nevertheless', 'accordingly', 'please', 'kindly', 'appreciate', 'thank'];
        const casualWords = ['hey', 'hi', 'yo', 'cool', 'awesome', 'btw', 'lol', 'omg', 'gonna', 'wanna'];
        
        let professionalScore = 0;
        let casualScore = 0;
        
        professionalWords.forEach(word => {
            if (lowerText.includes(word)) professionalScore++;
        });
        
        casualWords.forEach(word => {
            if (lowerText.includes(word)) casualScore++;
        });
        
        if (professionalScore > casualScore && sentiment.score > -0.3) {
            tone = 'professional';
        } else if (casualScore > professionalScore) {
            tone = 'casual';
        }
        
        badges.forEach(badge => {
            if (badge.dataset.tone === tone) {
                badge.classList.add('active');
            } else {
                badge.classList.remove('active');
            }
        });
        
        let advice = '';
        if (tone === 'professional' && sentiment.label === 'Negative') {
            advice = '💼 Your tone is professional but negative. Consider softening criticism with positive framing.';
        } else if (tone === 'casual' && sentiment.label === 'Negative') {
            advice = '🎮 Casual + Negative can come across as dismissive. Try more structured language.';
        } else if (tone === 'professional') {
            advice = '👍 Professional tone detected. Great for business communication!';
        } else if (tone === 'casual') {
            advice = '✨ Casual tone detected. Perfect for friends or informal teams.';
        } else {
            advice = '📝 Neutral tone. Balanced and safe for most situations.';
        }
        
        document.getElementById('toneAdvice').innerHTML = advice;
    }

    generateSuggestions(sentiment, text) {
        const suggestionsDiv = document.getElementById('suggestions');
        const suggestions = [];
        
        if (sentiment.label === 'Negative') {
            suggestions.push('🔹 Replace "wrong/bad" with "needs improvement" or "could be enhanced"');
            suggestions.push('🔹 Add context before criticizing: "I see your point, however..."');
            suggestions.push('🔹 End with a constructive suggestion or question');
        }
        
        if (sentiment.label === 'Positive' && text.length < 50) {
            suggestions.push('🔹 Add specific details to make your positive feedback more impactful');
        }
        
        if (text.includes('!') && text.split('!').length > 3) {
            suggestions.push('🔹 Too many exclamation marks! Consider using calmer punctuation');
        }
        
        if (text === text.toUpperCase() && text.length > 20) {
            suggestions.push('🔹 ALL CAPS detected! This can be perceived as shouting');
        }
        
        if (suggestions.length === 0) {
            suggestions.push('✅ Your email looks good! Ready to send.');
            suggestions.push('💡 Pro tip: Read it aloud to check the tone');
        }
        
        suggestionsDiv.innerHTML = `<ul class="suggestions-list">${suggestions.map(s => `<li>${s}</li>`).join('')}</ul>`;
    }

    suggestRewrite(tone) {
        const text = document.getElementById('emailInput').value;
        let suggestion = '';
        
        if (tone === 'professional') {
            suggestion = 'Try starting with: "Dear team,\n\nI wanted to follow up regarding..."';
        } else if (tone === 'casual') {
            suggestion = 'Try starting with: "Hey everyone,\n\nJust wanted to quickly check in about..."';
        }
        
        alert(`💡 Rewrite suggestion:\n\n${suggestion}\n\nTip: Keep your original meaning while adjusting the tone.`);
    }

    downloadPDFReport() {
        const text = document.getElementById('emailInput').value;
        if (!text.trim()) {
            alert('Please write some text first');
            return;
        }
        
        const sentiment = this.analyzeSentiment(text);
        const report = `
ToneGuard Email Analysis Report
================================

Original Text:
${text.substring(0, 500)}${text.length > 500 ? '...' : ''}

Sentiment Analysis:
- Sentiment: ${sentiment.label}
- Confidence: ${(sentiment.confidence * 100).toFixed(1)}%
- Score: ${sentiment.score.toFixed(2)} (range -1 to 1)

Statistics:
- Characters: ${text.length}
- Words: ${text.trim().split(/\s+/).length}

Generated: ${new Date().toLocaleString()}
This report is generated locally - no data was sent to any server.
        `;
        
        // Create and download text report (PDF would require additional library)
        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `toneguard-report-${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ToneGuard();
});