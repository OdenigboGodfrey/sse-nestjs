export class UserDTO {
  constructor(init?: Partial<UserDTO>) {
    Object.assign(this, init);
  }
  email: string;
  password: string;
  name: string;
  companyId: string;
}
