import {
  type ChapterProgress,
  chapterParamsSchema,
  type NewAnswer,
  type NewAttempt,
  newAnswerSchema,
  newAttemptSchema,
  type PrepProgress,
  type ProblemNotes,
  type ProblemProgress,
  problemNotesSchema,
  problemParamsSchema,
  type QuestionProgress,
  type ReadSections,
  readSectionsSchema,
} from '@lt/shared';
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ZodPipe } from '../../platform/http/zod.pipe';
import type { AuthUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/current-user.decorator';
import { PrepService } from './prep.service';

const ProblemParams = () => Param(new ZodPipe(problemParamsSchema));

@Controller('prep')
export class PrepController {
  constructor(private readonly prep: PrepService) {}

  @Get('progress')
  progress(@CurrentUser() user: AuthUser): Promise<PrepProgress> {
    return this.prep.progress(user.id);
  }

  @Patch('problems/:slug')
  saveNotes(
    @CurrentUser() user: AuthUser,
    @ProblemParams() { slug }: { slug: string },
    @Body(new ZodPipe(problemNotesSchema)) body: ProblemNotes,
  ): Promise<ProblemProgress> {
    return this.prep.saveNotes(user.id, slug, body);
  }

  @Post('problems/:slug/attempts')
  addAttempt(
    @CurrentUser() user: AuthUser,
    @ProblemParams() { slug }: { slug: string },
    @Body(new ZodPipe(newAttemptSchema)) body: NewAttempt,
  ): Promise<ProblemProgress> {
    return this.prep.addAttempt(user.id, slug, body);
  }

  @Delete('problems/:slug/attempts/:id')
  removeAttempt(
    @CurrentUser() user: AuthUser,
    @ProblemParams() { slug }: { slug: string },
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ProblemProgress> {
    return this.prep.removeAttempt(user.id, slug, id);
  }

  @Post('answers')
  addAnswer(
    @CurrentUser() user: AuthUser,
    @Body(new ZodPipe(newAnswerSchema)) body: NewAnswer,
  ): Promise<QuestionProgress> {
    return this.prep.addAnswer(user.id, body);
  }

  @Post('chapters/:topic/:chapter/read')
  readSections(
    @CurrentUser() user: AuthUser,
    @Param(new ZodPipe(chapterParamsSchema)) { topic, chapter }: { topic: string; chapter: string },
    @Body(new ZodPipe(readSectionsSchema)) body: ReadSections,
  ): Promise<ChapterProgress> {
    return this.prep.readSections(user.id, topic, chapter, body.sections);
  }
}
