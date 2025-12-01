import { Injectable, HttpException } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class ExternalContentService {
  // Free Dictionary API - no key needed
  private readonly DICTIONARY_API = 'https://api.dictionaryapi.dev/api/v2/entries/en';
  
  // Random Word API - no key needed
  private readonly RANDOM_WORD_API = 'https://random-word-api.herokuapp.com';
  
  // Quotable API for quotes - no key needed
  private readonly QUOTES_API = 'https://api.quotable.io';

  /**
   * Get random English words
   */
  async getRandomWords(count: number = 10): Promise<string[]> {
    try {
      const response = await axios.get(`${this.RANDOM_WORD_API}/word`, {
        params: { number: count }
      });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch random words:', error.message);
      return [];
    }
  }

  /**
   * Get word definition and pronunciation from Free Dictionary API
   */
  async getWordDetails(word: string): Promise<any> {
    try {
      const response = await axios.get(`${this.DICTIONARY_API}/${word}`);
      const data = response.data[0];
      
      return {
        word: data.word,
        phonetic: data.phonetic || '',
        phonetics: data.phonetics || [],
        meanings: data.meanings || [],
        example: data.meanings[0]?.definitions[0]?.example || '',
        definition: data.meanings[0]?.definitions[0]?.definition || '',
      };
    } catch (error) {
      console.error(`Failed to fetch details for word "${word}":`, error.message);
      return null;
    }
  }

  /**
   * Get random inspirational quote
   */
  async getRandomQuote(): Promise<{ content: string; author: string; tags: string[] } | null> {
    try {
      const response = await axios.get(`${this.QUOTES_API}/random`);
      return {
        content: response.data.content,
        author: response.data.author,
        tags: response.data.tags,
      };
    } catch (error) {
      console.error('Failed to fetch quote:', error.message);
      return null;
    }
  }

  /**
   * Generate beginner-level sentences using common words
   */
  async generateBeginnerSentences(): Promise<string[]> {
    const templates = [
      "Hello, my name is {name}. I am from {place}.",
      "I like to {verb} {noun} every day.",
      "The weather is {adjective} today.",
      "I am learning English because it is {adjective}.",
      "My favorite {noun} is {item}.",
      "I can {verb} very well.",
      "I usually {verb} at {time}.",
      "I have a {adjective} {noun}.",
    ];

    const names = ['Sarah', 'John', 'Maria', 'David', 'Emma'];
    const places = ['New York', 'London', 'Tokyo', 'Paris', 'Sydney'];
    const verbs = ['eat', 'read', 'play', 'study', 'watch'];
    const nouns = ['book', 'movie', 'music', 'food', 'sport'];
    const adjectives = ['good', 'nice', 'beautiful', 'interesting', 'wonderful'];
    const items = ['pizza', 'soccer', 'coffee', 'chocolate', 'dancing'];
    const times = ['7 AM', 'noon', 'evening', 'night', 'morning'];

    const getRandom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

    return templates.map(template => 
      template
        .replace('{name}', getRandom(names))
        .replace('{place}', getRandom(places))
        .replace('{verb}', getRandom(verbs))
        .replace('{noun}', getRandom(nouns))
        .replace('{adjective}', getRandom(adjectives))
        .replace('{item}', getRandom(items))
        .replace('{time}', getRandom(times))
    );
  }

  /**
   * Auto-generate shadowing exercises from external APIs
   */
  async generateExercisesFromAPIs(count: number = 5): Promise<any[]> {
    const exercises: any[] = [];

    try {
      console.log('🔄 Starting to generate exercises from APIs...');
      
      // 1. Generate beginner sentences first (always works, no API needed)
      console.log('📝 Generating beginner sentences...');
      const beginnerSentences = await this.generateBeginnerSentences();
      const beginnerCount = Math.min(count, 5);
      
      for (let i = 0; i < beginnerCount; i++) {
        const sentence = beginnerSentences[i];
        exercises.push({
          title: `Basic Conversation ${i + 1}`,
          description: 'Practice everyday English conversation',
          level: 'beginner',
          transcript: sentence,
          duration: Math.ceil(sentence.split(' ').length * 0.5),
          tags: ['conversation', 'daily', 'basic'],
          source: 'generated',
        });
      }
      console.log(`✅ Generated ${beginnerCount} beginner exercises`);

      // 2. Try to generate from quotes (Advanced level) - may fail if API is down
      const quoteCount = Math.min(count - exercises.length, 3);
      if (quoteCount > 0) {
        console.log(`📚 Attempting to fetch ${quoteCount} quotes from API...`);
        for (let i = 0; i < quoteCount; i++) {
          try {
            const quote = await this.getRandomQuote();
            if (quote) {
              exercises.push({
                title: `Quote by ${quote.author}`,
                description: `Inspirational quote about ${quote.tags.join(', ')}`,
                level: 'advanced',
                transcript: quote.content,
                duration: Math.ceil(quote.content.split(' ').length * 0.6),
                tags: [...quote.tags, 'quote', 'inspiration'],
                source: 'quotable-api',
              });
              console.log(`✅ Added quote by ${quote.author}`);
            }
          } catch (err) {
            console.warn(`⚠️ Failed to fetch quote ${i + 1}, skipping...`);
          }
        }
      }

      console.log(`✅ Total exercises generated: ${exercises.length}`);
      return exercises;
    } catch (error) {
      console.error('❌ Failed to generate exercises from APIs:', error);
      // Return at least some generated sentences if API fails
      const fallbackSentences = await this.generateBeginnerSentences();
      return fallbackSentences.slice(0, count).map((sentence, i) => ({
        title: `Basic Conversation ${i + 1}`,
        description: 'Practice everyday English conversation',
        level: 'beginner',
        transcript: sentence,
        duration: Math.ceil(sentence.split(' ').length * 0.5),
        tags: ['conversation', 'daily', 'basic'],
        source: 'generated-fallback',
      }));
    }
  }

  /**
   * Get news headlines for intermediate exercises (requires newsapi.org key)
   */
  async getNewsHeadlines(apiKey?: string): Promise<any[]> {
    if (!apiKey) {
      console.log('News API key not provided, skipping news exercises');
      return [];
    }

    try {
      const response = await axios.get('https://newsapi.org/v2/top-headlines', {
        params: {
          country: 'us',
          category: 'technology',
          pageSize: 5,
        },
        headers: {
          'X-Api-Key': apiKey,
        },
      });

      return response.data.articles.map(article => ({
        title: article.title,
        description: article.description,
        level: 'intermediate',
        transcript: `${article.title}. ${article.description}`,
        duration: Math.ceil((article.title + article.description).split(' ').length * 0.6),
        tags: ['news', 'technology', 'current events'],
        source: 'news-api',
      }));
    } catch (error) {
      console.error('Failed to fetch news:', error.message);
      return [];
    }
  }
}
