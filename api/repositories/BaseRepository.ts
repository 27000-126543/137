export interface IBaseRepository<T> {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  create(data: Partial<T>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T | null>;
  delete(id: string): Promise<boolean>;
}

export abstract class BaseRepository<T> implements IBaseRepository<T> {
  protected items: T[] = [];

  async findById(id: string): Promise<T | null> {
    const item = this.items.find((i: any) => i.id === id) || null;
    return item ? { ...item } : null;
  }

  async findAll(): Promise<T[]> {
    return [...this.items];
  }

  async create(data: Partial<T>): Promise<T> {
    const item = { ...data, id: crypto.randomUUID() } as T;
    this.items.push(item);
    return { ...item };
  }

  async update(id: string, data: Partial<T>): Promise<T | null> {
    const index = this.items.findIndex((i: any) => i.id === id);
    if (index === -1) return null;
    this.items[index] = { ...this.items[index], ...data };
    return { ...this.items[index] };
  }

  async delete(id: string): Promise<boolean> {
    const index = this.items.findIndex((i: any) => i.id === id);
    if (index === -1) return false;
    this.items.splice(index, 1);
    return true;
  }
}
