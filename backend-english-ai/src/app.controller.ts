import { Controller, Post, UploadedFile, UseInterceptors, Body, UseGuards } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AppService } from './app.service';
import { diskStorage } from 'multer';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { CurrentUser } from './auth/current-user.decorator';

@Controller('api')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post('chat')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('audio', {
    storage: diskStorage({
      destination: './uploads',
      filename: (req, file, cb) => cb(null, `${Date.now()}.wav`),
    }),
  }))
  async chat(
    @UploadedFile() file: Express.Multer.File,
    @Body('threadId') threadId: string,
    @CurrentUser() user: any,
  ) {
    // Link chat với user đã authenticated
    const id = threadId || `${user.userId}-${Date.now()}`;
    return this.appService.chatWithAudio(file.path, id, user.userId);
  }
}