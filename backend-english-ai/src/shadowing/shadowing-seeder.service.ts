import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ShadowingExercise, ShadowingExerciseDocument } from './schemas/shadowing.schema';

@Injectable()
export class ShadowingSeederService {
  constructor(
    @InjectModel(ShadowingExercise.name) private exerciseModel: Model<ShadowingExerciseDocument>,
  ) {}

  async seedSampleExercises() {
    const count = await this.exerciseModel.countDocuments();
    if (count > 0) {
      return { message: 'Exercises already exist', count };
    }

    const sampleExercises = [
      {
        title: "Introduce Yourself - Beginner",
        description: "Learn how to introduce yourself confidently in English",
        level: "beginner",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", // Placeholder
        transcript: "Hello, my name is Sarah. I am from New York. I work as a teacher. Nice to meet you.",
        duration: 8,
        tags: ["introduction", "greetings", "basic"],
      },
      {
        title: "Daily Routine",
        description: "Talk about your daily activities",
        level: "beginner",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        transcript: "I wake up at seven o'clock every morning. I brush my teeth and have breakfast. Then I go to work.",
        duration: 10,
        tags: ["routine", "daily life", "basic"],
      },
      {
        title: "Ordering Food at Restaurant",
        description: "Practice ordering food and drinks",
        level: "beginner",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        transcript: "I would like to order a cheeseburger with fries, please. And a large Coke to drink. Thank you very much.",
        duration: 9,
        tags: ["restaurant", "food", "ordering"],
      },
      {
        title: "Asking for Directions",
        description: "Learn how to ask for and give directions",
        level: "intermediate",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
        transcript: "Excuse me, could you tell me how to get to the nearest subway station? You need to go straight ahead for two blocks, then turn left at the traffic light.",
        duration: 12,
        tags: ["directions", "navigation", "travel"],
      },
      {
        title: "Job Interview Question",
        description: "Answer common interview questions professionally",
        level: "intermediate",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
        transcript: "I am passionate about technology and solving complex problems. In my previous role, I led a team that improved efficiency by thirty percent through innovative solutions.",
        duration: 14,
        tags: ["interview", "work", "professional"],
      },
      {
        title: "Making Phone Call",
        description: "Professional phone conversation skills",
        level: "intermediate",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
        transcript: "Good morning, this is Michael calling from ABC Company. I would like to speak with Mr. Johnson about the meeting scheduled for tomorrow at two p.m.",
        duration: 11,
        tags: ["phone", "business", "communication"],
      },
      {
        title: "Business Presentation Opening",
        description: "Start your presentation with confidence",
        level: "advanced",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
        transcript: "Good afternoon everyone. Thank you for joining us today. I'm delighted to present our innovative solution that leverages artificial intelligence to streamline workflows and maximize productivity across diverse industries.",
        duration: 16,
        tags: ["business", "presentation", "professional"],
      },
      {
        title: "Academic Discussion",
        description: "Discuss complex topics academically",
        level: "advanced",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
        transcript: "The research demonstrates a significant correlation between environmental factors and behavioral patterns. Furthermore, the longitudinal study reveals compelling evidence that supports our hypothesis regarding cognitive development.",
        duration: 15,
        tags: ["academic", "research", "formal"],
      },
      {
        title: "Weather Small Talk",
        description: "Make casual conversation about weather",
        level: "beginner",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
        transcript: "It's such a beautiful day today, isn't it? The sun is shining and there's a nice cool breeze. Perfect weather for a walk in the park.",
        duration: 10,
        tags: ["small talk", "weather", "casual"],
      },
      {
        title: "Shopping Conversation",
        description: "Talk with shop assistants",
        level: "beginner",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
        transcript: "Hi, I'm looking for a blue shirt in medium size. Do you have this in stock? How much does it cost?",
        duration: 8,
        tags: ["shopping", "retail", "basic"],
      },
      {
        title: "Hotel Check-in",
        description: "Check into a hotel smoothly",
        level: "intermediate",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3",
        transcript: "Good evening. I have a reservation under the name Johnson. I booked a double room for three nights. Could I have a room with a view if possible?",
        duration: 11,
        tags: ["travel", "hotel", "booking"],
      },
      {
        title: "Complaint Handling",
        description: "Express complaints professionally",
        level: "intermediate",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3",
        transcript: "I'm sorry to bother you, but I'm not entirely satisfied with the service. The delivery was delayed by three days, and the product packaging was damaged when it arrived.",
        duration: 13,
        tags: ["complaint", "customer service", "problem"],
      },
      {
        title: "Negotiation Skills",
        description: "Business negotiation practice",
        level: "advanced",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3",
        transcript: "We appreciate your offer, however, we believe there's room for negotiation on the pricing structure. Considering the volume we're discussing, would you be open to exploring a more competitive rate that benefits both parties?",
        duration: 17,
        tags: ["negotiation", "business", "advanced"],
      },
      {
        title: "Medical Appointment",
        description: "Talk to doctors about symptoms",
        level: "intermediate",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3",
        transcript: "Doctor, I've been experiencing severe headaches for the past week. They usually occur in the afternoon and last for several hours. I've also been feeling dizzy occasionally.",
        duration: 12,
        tags: ["medical", "health", "symptoms"],
      },
      {
        title: "Giving Opinions",
        description: "Express your views clearly",
        level: "intermediate",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3",
        transcript: "In my opinion, technology has significantly improved our quality of life. However, I also think we need to be mindful of maintaining a healthy balance between digital and real-world interactions.",
        duration: 14,
        tags: ["opinion", "discussion", "debate"],
      },
    ];

    const created = await this.exerciseModel.insertMany(sampleExercises);
    return {
      message: 'Sample exercises created successfully',
      count: created.length,
      exercises: created.map(e => ({ id: e._id, title: e.title, level: e.level })),
    };
  }

  async clearAllExercises() {
    const result = await this.exerciseModel.deleteMany({});
    return { message: 'All exercises deleted', count: result.deletedCount };
  }
}
