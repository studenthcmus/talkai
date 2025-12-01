import { Controller, Post, UploadedFile, UseInterceptors, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AppService } from './app.service';
import { diskStorage } from 'multer';

@Controller('api')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post('chat')
  @UseInterceptors(FileInterceptor('audio', {
    storage: diskStorage({
      destination: './uploads',
      filename: (req, file, cb) => cb(null, `${Date.now()}.wav`),
    }),
  }))
  async chat(
    @UploadedFile() file: Express.Multer.File,
    @Body('threadId') threadId: string // <--- Đã đổi thành threadId
  ) {
    // Nếu client quên gửi ID, ta tạo tạm 1 cái mặc định
    const id = threadId || 'session-mac-dinh';
    return this.appService.chatWithAudio(file.path, id);
  }
}