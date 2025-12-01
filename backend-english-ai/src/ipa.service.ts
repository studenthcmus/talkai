import { Injectable } from '@nestjs/common';

/**
 * Service chuyển đổi text tiếng Anh sang IPA (International Phonetic Alphabet)
 * Sử dụng dictionary-based approach với fallback rules
 */

@Injectable()
export class IPAService {
  // Dictionary mapping common English words to IPA
  private ipaDict: Map<string, string> = new Map([
    // Common words
    ['hello', 'həˈloʊ'],
    ['hi', 'haɪ'],
    ['hey', 'heɪ'],
    ['thank', 'θæŋk'],
    ['thanks', 'θæŋks'],
    ['you', 'juː'],
    ['your', 'jɔːr'],
    ['I', 'aɪ'],
    ['me', 'miː'],
    ['my', 'maɪ'],
    ['we', 'wiː'],
    ['our', 'aʊər'],
    ['they', 'ðeɪ'],
    ['them', 'ðem'],
    ['their', 'ðer'],
    ['this', 'ðɪs'],
    ['that', 'ðæt'],
    ['these', 'ðiːz'],
    ['those', 'ðoʊz'],
    ['what', 'wɑt'],
    ['when', 'wen'],
    ['where', 'wer'],
    ['who', 'huː'],
    ['why', 'waɪ'],
    ['how', 'haʊ'],
    ['can', 'kæn'],
    ['could', 'kʊd'],
    ['would', 'wʊd'],
    ['should', 'ʃʊd'],
    ['will', 'wɪl'],
    ['may', 'meɪ'],
    ['might', 'maɪt'],
    ['must', 'mʌst'],
    ['do', 'duː'],
    ['does', 'dʌz'],
    ['did', 'dɪd'],
    ['have', 'hæv'],
    ['has', 'hæz'],
    ['had', 'hæd'],
    ['be', 'biː'],
    ['am', 'æm'],
    ['is', 'ɪz'],
    ['are', 'ɑːr'],
    ['was', 'wɑz'],
    ['were', 'wɜːr'],
    ['been', 'bɪn'],
    ['being', 'ˈbiːɪŋ'],
    ['get', 'ɡet'],
    ['got', 'ɡɑt'],
    ['go', 'ɡoʊ'],
    ['going', 'ˈɡoʊɪŋ'],
    ['went', 'went'],
    ['gone', 'ɡɔn'],
    ['make', 'meɪk'],
    ['take', 'teɪk'],
    ['see', 'siː'],
    ['look', 'lʊk'],
    ['come', 'kʌm'],
    ['want', 'wɑnt'],
    ['need', 'niːd'],
    ['like', 'laɪk'],
    ['love', 'lʌv'],
    ['know', 'noʊ'],
    ['think', 'θɪŋk'],
    ['good', 'ɡʊd'],
    ['great', 'ɡreɪt'],
    ['nice', 'naɪs'],
    ['fine', 'faɪn'],
    ['okay', 'oʊˈkeɪ'],
    ['ok', 'oʊˈkeɪ'],
    ['yes', 'jes'],
    ['no', 'noʊ'],
    ['not', 'nɑt'],
    ['very', 'ˈveri'],
    ['much', 'mʌtʃ'],
    ['more', 'mɔːr'],
    ['most', 'moʊst'],
    ['all', 'ɔːl'],
    ['some', 'sʌm'],
    ['any', 'ˈeni'],
    ['every', 'ˈevri'],
    ['each', 'iːtʃ'],
    ['one', 'wʌn'],
    ['two', 'tuː'],
    ['three', 'θriː'],
    ['four', 'fɔːr'],
    ['five', 'faɪv'],
    ['six', 'sɪks'],
    ['seven', 'ˈsevən'],
    ['eight', 'eɪt'],
    ['nine', 'naɪn'],
    ['ten', 'ten'],
    ['the', 'ðə'],
    ['a', 'ə'],
    ['an', 'æn'],
    ['and', 'ænd'],
    ['or', 'ɔːr'],
    ['but', 'bʌt'],
    ['if', 'ɪf'],
    ['because', 'bɪˈkɔz'],
    ['so', 'soʊ'],
    ['then', 'ðen'],
    ['now', 'naʊ'],
    ['here', 'hɪr'],
    ['there', 'ðer'],
    ['today', 'təˈdeɪ'],
    ['tomorrow', 'təˈmɑroʊ'],
    ['yesterday', 'ˈjestərdeɪ'],
    ['time', 'taɪm'],
    ['day', 'deɪ'],
    ['night', 'naɪt'],
    ['morning', 'ˈmɔrnɪŋ'],
    ['afternoon', 'ˌæftərˈnuːn'],
    ['evening', 'ˈiːvnɪŋ'],
    ['week', 'wiːk'],
    ['month', 'mʌnθ'],
    ['year', 'jɪr'],
    ['world', 'wɜrld'],
    ['people', 'ˈpiːpəl'],
    ['person', 'ˈpɜrsən'],
    ['man', 'mæn'],
    ['woman', 'ˈwʊmən'],
    ['child', 'tʃaɪld'],
    ['children', 'ˈtʃɪldrən'],
    ['friend', 'frend'],
    ['family', 'ˈfæməli'],
    ['name', 'neɪm'],
    ['place', 'pleɪs'],
    ['thing', 'θɪŋ'],
    ['work', 'wɜrk'],
    ['study', 'ˈstʌdi'],
    ['learn', 'lɜrn'],
    ['teach', 'tiːtʃ'],
    ['speak', 'spiːk'],
    ['talk', 'tɔːk'],
    ['say', 'seɪ'],
    ['tell', 'tel'],
    ['ask', 'æsk'],
    ['answer', 'ˈænsər'],
    ['question', 'ˈkwestʃən'],
    ['help', 'help'],
    ['practice', 'ˈpræktɪs'],
    ['try', 'traɪ'],
    ['improve', 'ɪmˈpruːv'],
    ['better', 'ˈbetər'],
    ['best', 'best'],
    ['english', 'ˈɪŋɡlɪʃ'],
    ['language', 'ˈlæŋɡwɪdʒ'],
    ['word', 'wɜrd'],
    ['sentence', 'ˈsentəns'],
    ['pronunciation', 'prəˌnʌnsiˈeɪʃən'],
    ['grammar', 'ˈɡræmər'],
    ['vocabulary', 'voʊˈkæbjəleri'],
    ['understand', 'ˌʌndərˈstænd'],
    ['please', 'pliːz'],
    ['sorry', 'ˈsɑri'],
    ['excuse', 'ɪkˈskjuːs'],
    ['pardon', 'ˈpɑrdən'],
    ['welcome', 'ˈwelkəm'],
    ['goodbye', 'ɡʊdˈbaɪ'],
    ['bye', 'baɪ'],
    ['coach', 'koʊtʃ'],
    ['teacher', 'ˈtiːtʃər'],
    ['student', 'ˈstuːdənt'],
    ['course', 'kɔːrs'],
    ['lesson', 'ˈlesən'],
    ['happy', 'ˈhæpi'],
    ['of', 'ʌv'],
    ['course', 'kɔːrs'],
    ['specific', 'spəˈsɪfɪk'],
    ['area', 'ˈeriə'],
    ['areas', 'ˈeriəz'],
    ['looking', 'ˈlʊkɪŋ'],
    ['improve', 'ɪmˈpruːv'],
  ]);

  /**
   * Convert text to IPA with word-by-word mapping
   */
  async textToIPA(text: string): Promise<{ text: string; ipa: string; words: Array<{ word: string; ipa: string }> }> {
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, '') // Remove punctuation
      .split(/\s+/)
      .filter(w => w.length > 0);

    const ipaWords = words.map(word => {
      const ipa = this.ipaDict.get(word) || this.guessIPA(word);
      return { word, ipa };
    });

    const fullIPA = ipaWords.map(w => w.ipa).join(' ');

    return {
      text: text,
      ipa: fullIPA,
      words: ipaWords
    };
  }

  /**
   * Guess IPA for unknown words using simple rules
   */
  private guessIPA(word: string): string {
    // Simple fallback - convert to approximate IPA
    // This is a simplified approach; for production, use a proper phonetic dictionary API
    let ipa = word;
    
    // Common letter-to-sound rules (very simplified)
    ipa = ipa.replace(/th/g, 'θ');
    ipa = ipa.replace(/sh/g, 'ʃ');
    ipa = ipa.replace(/ch/g, 'tʃ');
    ipa = ipa.replace(/ng/g, 'ŋ');
    ipa = ipa.replace(/ee/g, 'iː');
    ipa = ipa.replace(/oo/g, 'uː');
    ipa = ipa.replace(/ay/g, 'eɪ');
    ipa = ipa.replace(/oy/g, 'ɔɪ');
    ipa = ipa.replace(/ow/g, 'aʊ');
    
    return ipa;
  }

  /**
   * Get IPA for a single word
   */
  getWordIPA(word: string): string {
    const clean = word.toLowerCase().replace(/[^\w]/g, '');
    return this.ipaDict.get(clean) || this.guessIPA(clean);
  }
}
