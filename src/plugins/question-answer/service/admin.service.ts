import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ID, RequestContext, TransactionalConnection } from "@vendure/core";
import { Question } from "../entities/question.entity";

interface AnswerInput {
  id: ID;
  answer: string;
}

@Injectable()
export class QuestionAdminService {
  constructor(private connection: TransactionalConnection) {}

  async addAnswer(ctx: RequestContext, data: AnswerInput) {
    try {
      if (!data.id || !data.answer || data.answer.length === 0) {
        throw new BadRequestException("Answer cannot be left empty");
      }

      const questionExits = await this.questionExists(ctx, data.id);

      if (
        questionExits?.answer !== null &&
        questionExits?.answer?.length !== 0
      ) {
        return {
          success: false,
          message: "This question has already been answered",
        };
      }

      await this.connection
        .getRepository(ctx, Question)
        .update({ id: data.id }, { answer: data.answer });

      return {
        success: true,
        message: "Answer created successfully",
      };
    } catch (error) {
      error instanceof Error
        ? console.log(error.message)
        : console.log(
            "Something went wrong while adding the answer, ",
            error as string,
          );
    }
  }

  async editAnswer(ctx: RequestContext, data: AnswerInput) {
    try {
      if (!data.id || !data.answer || data.answer.length === 0) {
        throw new BadRequestException("Answer cannot be left empty");
      }

      await this.questionExists(ctx, data.id);

      await this.connection
        .getRepository(ctx, Question)
        .update({ id: data.id }, { answer: data.answer });
      return {
        success: true,
        message: "Answer edited successfully",
      };
    } catch (error) {
      error instanceof Error
        ? console.log(error.message)
        : console.log(
            "Something went wrong while adding the answer, ",
            error as string,
          );
    }
  }

  async deleteAnswer(ctx: RequestContext, id: ID) {
    try {
      (await this.questionExists(ctx, id)) as Question;
      this.connection.getRepository(ctx, Question).update(
        {
          id,
        },
        { answer: null as any },
      );
      return {
        success: true,
        message: "Answer deleted successfully",
      };
    } catch (error) {
      error instanceof Error
        ? console.log(error.message)
        : console.log(
            "Something went wrong while adding the question, ",
            error as string,
          );
    }
  }

  async questionExists(ctx: RequestContext, id: ID) {
    try {
      const questionExists = await this.connection
        .getRepository(ctx, Question)
        .findOne({
          where: {
            id,
          },
        });
      if (!questionExists) {
        throw new NotFoundException("No any question with such id found");
      }

      return questionExists;
    } catch (error) {
      error instanceof Error
        ? console.log(error.message)
        : console.log(
            "Something went wrong while adding the question, ",
            error as string,
          );
    }
  }
}
