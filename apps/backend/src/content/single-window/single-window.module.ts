import { Module } from '@nestjs/common';
import { SingleWindowService } from './single-window.service';
import { SingleWindowController } from './single-window.controller';

@Module({
  providers: [SingleWindowService],
  controllers: [SingleWindowController],
})
export class SingleWindowModule {}
