/* eslint-disable */
import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class Message1770701100706 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'Messages',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'roomId',
            type: 'varchar',
          },
          {
            name: 'senderId',
            type: 'varchar',
          },
          {
            name: 'receiverId',
            type: 'varchar',
          },
          {
            name: 'message',
            type: 'varchar',
            length: '500',
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'NOW()',
            isNullable: false,
          },
        ],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('Messages');
  }
}
