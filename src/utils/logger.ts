import chalk from "chalk";

export class Logger {
  static info(msg: string): void {
    console.log(chalk.cyan("[INFO]  ") + msg);
  }

  static success(msg: string): void {
    console.log(chalk.green("[OK]    ") + msg);
  }

  static warn(msg: string): void {
    console.log(chalk.yellow("[WARN]  ") + msg);
  }

  static error(msg: string): void {
    console.log(chalk.red("[ERROR] ") + msg);
  }

  static disk(msg: string): void {
    console.log(chalk.magenta("[DISK]  ") + msg);
  }

  static dir(msg: string): void {
    console.log(chalk.blue("[DIR]   ") + msg);
  }

  static file(msg: string): void {
    console.log(chalk.white("[FILE]  ") + msg);
  }

  static blank(): void {
    console.log();
  }

  static divider(): void {
    console.log(chalk.gray("─".repeat(50)));
  }

  static header(title: string): void {
    Logger.blank();
    Logger.divider();
    console.log(chalk.bold.white(`  ${title}`));
    Logger.divider();
  }
}
