import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './interfaces/auth.module.js';
import { UsabilityMethodsModule } from './interfaces/http/usability-methods/usability-methods.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    UsabilityMethodsModule,
  ],
})
export class AppModule {}
