import {
  type ChapterProgress,
  type Completion,
  chapterParamsSchema,
  completionSchema,
  type DesignAttempt,
  designParamsSchema,
  type MarginNote,
  type MarginNoteChange,
  marginNoteChangeSchema,
  type NewAnswer,
  type NewAttempt,
  type NewDesignAttempt,
  type NewMarginNote,
  newAnswerSchema,
  newAttemptSchema,
  newDesignAttemptSchema,
  newMarginNoteSchema,
  type PracticeRun,
  type PrepProgress,
  type ProblemNotes,
  type ProblemProgress,
  problemNotesSchema,
  problemParamsSchema,
  type QuestionProgress,
  type ReadSections,
  type Run,
  readSectionsSchema,
  runParamsSchema,
  runSchema,
} from '@lt/shared';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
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

  @Post('designs/:slug/attempts')
  addDesignAttempt(
    @CurrentUser() user: AuthUser,
    @Param(new ZodPipe(designParamsSchema)) { slug }: { slug: string },
    @Body(new ZodPipe(newDesignAttemptSchema)) body: NewDesignAttempt,
  ): Promise<DesignAttempt> {
    return this.prep.addDesignAttempt(user.id, slug, body);
  }

  @Delete('design-attempts/:id')
  @HttpCode(204)
  removeDesignAttempt(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.prep.removeDesignAttempt(user.id, id);
  }

  @Put('runs/:list')
  saveRun(
    @CurrentUser() user: AuthUser,
    @Param(new ZodPipe(runParamsSchema)) { list }: { list: string },
    @Body(new ZodPipe(runSchema)) body: Run,
  ): Promise<PracticeRun> {
    return this.prep.saveRun(user.id, list, body);
  }

  @Post('answers')
  addAnswer(
    @CurrentUser() user: AuthUser,
    @Body(new ZodPipe(newAnswerSchema)) body: NewAnswer,
  ): Promise<QuestionProgress> {
    return this.prep.addAnswer(user.id, body);
  }

  @Post('margin-notes')
  addMarginNote(
    @CurrentUser() user: AuthUser,
    @Body(new ZodPipe(newMarginNoteSchema)) body: NewMarginNote,
  ): Promise<MarginNote> {
    return this.prep.addMarginNote(user.id, body);
  }

  @Patch('margin-notes/:id')
  changeMarginNote(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodPipe(marginNoteChangeSchema)) body: MarginNoteChange,
  ): Promise<MarginNote> {
    return this.prep.changeMarginNote(user.id, id, body.note);
  }

  @Delete('margin-notes/:id')
  @HttpCode(204)
  removeMarginNote(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.prep.removeMarginNote(user.id, id);
  }

  @Post('chapters/:topic/:chapter/read')
  readSections(
    @CurrentUser() user: AuthUser,
    @Param(new ZodPipe(chapterParamsSchema)) { topic, chapter }: { topic: string; chapter: string },
    @Body(new ZodPipe(readSectionsSchema)) body: ReadSections,
  ): Promise<ChapterProgress> {
    return this.prep.readSections(user.id, topic, chapter, body.sections);
  }

  @Put('chapters/:topic/:chapter/completed')
  completeChapter(
    @CurrentUser() user: AuthUser,
    @Param(new ZodPipe(chapterParamsSchema)) { topic, chapter }: { topic: string; chapter: string },
    @Body(new ZodPipe(completionSchema)) body: Completion,
  ): Promise<ChapterProgress> {
    return this.prep.completeChapter(user.id, topic, chapter, body.completed);
  }
}
