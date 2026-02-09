/* eslint-disable */
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { User } from '../../auth/entities/user.entity';

export default class UserSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(User);
    await repository.insert([
      {
        userid: '1769073284080',
        email: 'john@gmail.com',
        password: '123456',
        username: 'john',
        role: 'admin',
        isBanned: false,
      },
    ]);
  }
}
