---
title: CQRS Pattern
date: 2025-09-27
updated: 2026-12-11
description: Command Query Responsibility Segregation (CQRS) uses one model to update information and another to read it, a separation that pays off in a few complex or read-heavy domains and adds risky complexity everywhere else.
aliases: ["CQRS", "Command Query Responsibility Segregation"]
tags: ["programming", "software-architecture", "distributed-systems", "databases"]
---

Command Query Responsibility Segregation (CQRS) is an architectural pattern that separates the read (query) operations from the write (command) operations in a system. This separation enables independent scaling, optimization, and evolution of read and write sides of an application.

## Overview

CQRS takes its vocabulary from Bertrand Meyer's Command Query Separation (CQS) principle. CQS says every method should either be a command that performs an action or a query that returns data, never both; CQRS applies the same split to a system's conceptual model, usually within one bounded context. Martin Fowler credits [Greg Young](http://codebetter.com/gregyoung/2010/02/16/cqrs-task-based-uis-event-sourcing-agh/) as the first person he heard describe the pattern.

### Core Concepts

- **Commands**: Operations that change the state of the system (write operations)
- **Queries**: Operations that read data from the system (read operations)
- **Separation**: Different models, databases, and scaling strategies for reads and writes

## The Core Idea: Two Conceptual Models

Most information systems start as a CRUD datastore: a mental model of records you create, read, update and delete.
As needs grow, that model strains on both sides.
Reads want to collapse several records into one or assemble virtual records from different places, and writes gain validation rules that only allow certain combinations of data.
The system ends up with several representations of the same information, which developers still resolve into one conceptual model shared by every presentation.

CQRS splits that single conceptual model in two: a **command model** for updates and a **query model** for display.
The argument is that in complicated domains one model serving both jobs grows more complex and does neither well.
A user reads a page rendered from the query model; a change they make is routed to the command model, and the resulting change is communicated back to the query model.

The split allows considerable variation:

- **Shared database**: both in-memory models use the same database, which acts as the channel between them.
- **Separate databases**: the query side's database becomes a real-time [reporting database](https://martinfowler.com/bliki/ReportingDatabase.html), and some mechanism has to carry changes from the command side to it.
- **One set of objects, two interfaces**: the same objects expose a command interface and a query interface, rather like views in a relational database. Fowler notes that in practice the models he hears about are usually fully separate.

Separate models raise the question of how tightly to keep them consistent, which is why CQRS so often comes with [[knowledge/tools-and-technology/web-and-internet-technologies/decentralized-web/holochain/concepts/eventual-consistency|eventual consistency]], task-based user interfaces and event collaboration between services.

## When Not to Use It

Fowler's own verdict is blunt: for most systems CQRS adds risky complexity.
Many systems fit a CRUD mental model and should be built that way, and most of the CQRS projects he encountered went badly, with the pattern acting as a significant force pushing the system into serious difficulties.

- **Scope it to a bounded context.** Apply CQRS to a specific portion of a system (a bounded context in [[domain-driven-design|Domain-Driven Design]] terms), never to the system as a whole.
- **Complex domains are the minority case.** Usually the command and query sides overlap enough that one shared model is easier. On a domain that does not match the pattern, CQRS lowers productivity and raises risk, even for a capable team.
- **Read/write disparity is the other real benefit.** Separating the two loads lets each scale independently and lets each side use its own optimization strategy, such as different database access techniques for reads and updates.
- **Try a reporting database first.** If the domain does not suit CQRS but a few demanding queries cause complexity or performance problems, offload just those queries to a reporting database and keep the main model for everything else.

## Why Use CQRS?

### Benefits

1. **Independent Scaling**: Read and write operations can be scaled independently based on their specific requirements
2. **Performance Optimization**: Read and write models can be optimized for their specific use cases
3. **Simplified Complexity**: Complex business logic is isolated to the write side
4. **Flexibility**: Different technologies can be used for reads and writes
5. **Improved Security**: Fine-grained control over read and write permissions
6. **Better User Experience**: Read operations can be highly optimized for fast response times

### Use Cases

- **High-Read Applications**: Systems with many more reads than writes
- **Complex Business Logic**: Applications with complicated write operations
- **Distributed Systems**: Systems requiring different consistency models for reads and writes
- **Event Sourcing Integration**: Systems that benefit from event sourcing
- **Microservices**: Individual services with different read/write requirements

## CQRS Architecture

### Basic CQRS Structure

```
┌─────────────────┐    ┌─────────────────┐
│   Client App    │    │   Client App    │
└─────────┬───────┘    └─────────┬───────┘
          │                      │
          ▼                      ▼
┌─────────────────┐    ┌─────────────────┐
│   Query API     │    │  Command API    │
└─────────┬───────┘    └─────────┬───────┘
          │                      │
          ▼                      ▼
┌─────────────────┐    ┌─────────────────┐
│   Read Model    │    │   Write Model   │
│ (Optimized for  │    │ (Business Logic │
│   queries)      │    │   & Validation) │
└─────────┬───────┘    └─────────┬───────┘
          │                      │
          ▼                      ▼
┌─────────────────┐    ┌─────────────────┐
│   Read Database │    │  Write Database │
│   (Denormalized)│    │   (Normalized)  │
└─────────────────┘    └─────────────────┘
```

### Command Side

The command side handles all write operations:

```typescript
// Command DTO (Data Transfer Object)
interface CreateUserCommand {
  readonly userId: string;
  readonly username: string;
  readonly email: string;
  readonly password: string;
}

// Command Handler
class CreateUserCommandHandler {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly eventBus: EventBus
  ) {}

  async handle(command: CreateUserCommand): Promise<void> {
    // Validate command
    this.validateCommand(command);

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(command.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Create user aggregate
    const user = User.create(
      command.userId,
      command.username,
      command.email,
      command.password
    );

    // Save to write database
    await this.userRepository.save(user);

    // Publish domain events
    await this.eventBus.publish(user.getUncommittedEvents());
    user.clearUncommittedEvents();
  }

  private validateCommand(command: CreateUserCommand): void {
    if (!command.username || command.username.length < 3) {
      throw new Error('Username must be at least 3 characters long');
    }

    if (!this.isValidEmail(command.email)) {
      throw new Error('Invalid email format');
    }
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
```

### Query Side

The query side handles all read operations:

```typescript
// Query DTO
interface GetUserByIdQuery {
  readonly userId: string;
}

interface UserDto {
  readonly id: string;
  readonly username: string;
  readonly email: string;
  readonly profileImageUrl?: string;
  readonly followersCount: number;
  readonly postsCount: number;
}

// Query Handler
class GetUserByIdQueryHandler {
  constructor(private readonly readDatabase: ReadDatabase) {}

  async handle(query: GetUserByIdQuery): Promise<UserDto | null> {
    // Direct database query for optimized read
    const result = await this.readDatabase.query(`
      SELECT
        u.id, u.username, u.email, u.profile_image_url,
        COUNT(f.id) as followers_count,
        COUNT(p.id) as posts_count
      FROM users u
      LEFT JOIN followers f ON f.followed_id = u.id
      LEFT JOIN posts p ON p.author_id = u.id
      WHERE u.id = $1
      GROUP BY u.id
    `, [query.userId]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      username: row.username,
      email: row.email,
      profileImageUrl: row.profile_image_url,
      followersCount: parseInt(row.followers_count),
      postsCount: parseInt(row.posts_count)
    };
  }
}
```

## Synchronization Strategies

### Event-Based Synchronization

The most common approach to keep read and write models synchronized:

```typescript
// Event Handler
class UserReadModelUpdater {
  constructor(private readonly readDatabase: ReadDatabase) {}

  @EventHandler(UserCreatedEvent)
  async onUserCreated(event: UserCreatedEvent): Promise<void> {
    await this.readDatabase.query(`
      INSERT INTO read_model.users (id, username, email, created_at)
      VALUES ($1, $2, $3, $4)
    `, [event.userId, event.username, event.email, event.timestamp]);
  }

  @EventHandler(UserProfileUpdatedEvent)
  async onUserProfileUpdated(event: UserProfileUpdatedEvent): Promise<void> {
    await this.readDatabase.query(`
      UPDATE read_model.users
      SET username = $2, profile_image_url = $3
      WHERE id = $1
    `, [event.userId, event.newUsername, event.newProfileImageUrl]);
  }

  @EventHandler(UserFollowedEvent)
  async onUserFollowed(event: UserFollowedEvent): Promise<void> {
    await this.readDatabase.query(`
      INSERT INTO read_model.followers (follower_id, followed_id, followed_at)
      VALUES ($1, $2, $3)
    `, [event.followerId, event.followedId, event.timestamp]);
  }
}
```

### Poll-Based Synchronization

For systems where event-driven architecture is not feasible:

```typescript
class ReadModelSynchronizer {
  constructor(
    private readonly writeDatabase: WriteDatabase,
    private readonly readDatabase: ReadDatabase
  ) {}

  async synchronize(): Promise<void> {
    // Get last synchronization timestamp
    const lastSync = await this.getLastSyncTimestamp();

    // Get changes from write database
    const changes = await this.writeDatabase.getChangesSince(lastSync);

    // Apply changes to read database
    for (const change of changes) {
      await this.applyChange(change);
    }

    // Update synchronization timestamp
    await this.updateLastSyncTimestamp();
  }

  private async applyChange(change: DatabaseChange): Promise<void> {
    switch (change.type) {
      case 'INSERT':
        await this.readDatabase.insert(change.table, change.data);
        break;
      case 'UPDATE':
        await this.readDatabase.update(change.table, change.id, change.data);
        break;
      case 'DELETE':
        await this.readDatabase.delete(change.table, change.id);
        break;
    }
  }
}
```

## CQRS with Event Sourcing

CQRS often works well with Event Sourcing, where the write model stores a sequence of events rather than the current state:

```typescript
// Event Sourced Aggregate
class User {
  private readonly events: DomainEvent[] = [];
  private readonly id: string;
  private username: string;
  private email: string;
  private version: number = 0;

  constructor(id: string, username: string, email: string) {
    this.id = id;
    this.username = username;
    this.email = email;
  }

  static create(id: string, username: string, email: string): User {
    const user = new User(id, username, email);
    user.apply(new UserCreatedEvent(id, username, email));
    return user;
  }

  updateProfile(newUsername: string, newEmail: string): void {
    this.apply(new UserProfileUpdatedEvent(
      this.id,
      this.username,
      newUsername,
      this.email,
      newEmail
    ));
  }

  private apply(event: DomainEvent): void {
    this.events.push(event);
    this.version++;

    if (event instanceof UserCreatedEvent) {
      this.username = event.username;
      this.email = event.email;
    } else if (event instanceof UserProfileUpdatedEvent) {
      this.username = event.newUsername;
      this.email = event.newEmail;
    }
  }

  getUncommittedEvents(): DomainEvent[] {
    return [...this.events];
  }

  clearUncommittedEvents(): void {
    this.events.length = 0;
  }

  // Rebuild from event history
  static fromHistory(events: DomainEvent[]): User {
    let user: User | null = null;

    for (const event of events) {
      if (event instanceof UserCreatedEvent) {
        user = new User(event.userId, event.username, event.email);
      } else if (user && event instanceof UserProfileUpdatedEvent) {
        user.apply(event);
      }
    }

    if (!user) {
      throw new Error('No UserCreatedEvent found in history');
    }

    return user;
  }
}

// Event Store
interface EventStore {
  saveEvents(aggregateId: string, events: DomainEvent[], expectedVersion: number): Promise<void>;
  getEvents(aggregateId: string): Promise<DomainEvent[]>;
}
```

## Implementation Patterns

### Simple CQRS

For smaller applications or when starting with CQRS:

```typescript
// Single application with separated handlers
class UserService {
  constructor(
    private readonly writeRepository: UserRepository,
    private readonly readRepository: UserReadRepository
  ) {}

  // Command method
  async createUser(command: CreateUserCommand): Promise<void> {
    const user = User.create(command.userId, command.username, command.email);
    await this.writeRepository.save(user);
  }

  // Query method
  async getUserById(query: GetUserByIdQuery): Promise<UserDto> {
    return await this.readRepository.findById(query.userId);
  }
}
```

### Advanced CQRS with Microservices

For larger, distributed systems:

```typescript
// Command Service
interface CommandService {
  executeCommand<T extends Command>(command: T): Promise<void>;
}

// Query Service
interface QueryService {
  executeQuery<T extends Query, R extends Result>(query: T): Promise<R>;
}

// Implementation
class UserCommandService implements CommandService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly eventBus: EventBus
  ) {}

  async executeCommand<T extends Command>(command: T): Promise<void> {
    await this.commandBus.dispatch(command);
  }
}

class UserQueryService implements QueryService {
  constructor(private readonly queryBus: QueryBus) {}

  async executeQuery<T extends Query, R extends Result>(query: T): Promise<R> {
    return await this.queryBus.dispatch<T, R>(query);
  }
}
```

## Database Strategies

### Write Database

- **Normalized Schema**: Optimized for data integrity and complex transactions
- **ACID Properties**: Strong consistency guarantees
- **Relational Databases**: PostgreSQL, MySQL for complex relationships
- **Document Databases**: MongoDB for flexible schemas

### Read Database

- **Denormalized Schema**: Optimized for read performance
- **Eventual Consistency**: Acceptable for most read operations
- **Specialized Databases**: Elasticsearch for search, Redis for caching
- **Materialized Views**: Pre-computed results for common queries

### Example Database Schemas

```sql
-- Write Model (Normalized)
CREATE TABLE users (
  id UUID PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL,
  updated_at TIMESTAMP NOT NULL
);

CREATE TABLE user_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  first_name VARCHAR(50),
  last_name VARCHAR(50),
  profile_image_url TEXT,
  bio TEXT
);

-- Read Model (Denormalized)
CREATE TABLE user_read_model (
  id UUID PRIMARY KEY,
  username VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL,
  profile_image_url TEXT,
  followers_count INTEGER DEFAULT 0,
  posts_count INTEGER DEFAULT 0,
  created_at TIMESTAMP NOT NULL,
  search_vector TSVECTOR
);

-- Index for search
CREATE INDEX user_search_idx ON user_read_model USING GIN(search_vector);
```

## Testing CQRS Applications

### Unit Testing Command Handlers

```typescript
describe('CreateUserCommandHandler', () => {
  let handler: CreateUserCommandHandler;
  let mockUserRepository: jest.Mocked<UserRepository>;
  let mockEventBus: jest.Mocked<EventBus>;

  beforeEach(() => {
    mockUserRepository = {
      save: jest.fn(),
      findByEmail: jest.fn()
    } as any;

    mockEventBus = {
      publish: jest.fn()
    } as any;

    handler = new CreateUserCommandHandler(mockUserRepository, mockEventBus);
  });

  it('should create user when valid command is provided', async () => {
    // Arrange
    const command: CreateUserCommand = {
      userId: 'user-123',
      username: 'johndoe',
      email: 'john@example.com',
      password: 'password123'
    };

    mockUserRepository.findByEmail.mockResolvedValue(null);

    // Act
    await handler.handle(command);

    // Assert
    expect(mockUserRepository.save).toHaveBeenCalled();
    expect(mockEventBus.publish).toHaveBeenCalled();
  });

  it('should throw error when user with email already exists', async () => {
    // Arrange
    const command: CreateUserCommand = {
      userId: 'user-123',
      username: 'johndoe',
      email: 'existing@example.com',
      password: 'password123'
    };

    mockUserRepository.findByEmail.mockResolvedValue({
      id: 'existing-user',
      username: 'existinguser',
      email: 'existing@example.com'
    });

    // Act & Assert
    await expect(handler.handle(command)).rejects.toThrow('User with this email already exists');
  });
});
```

### Integration Testing

```typescript
describe('CQRS Integration', () => {
  let commandService: CommandService;
  let queryService: QueryService;
  let writeDb: TestDatabase;
  let readDb: TestDatabase;

  beforeEach(async () => {
    writeDb = await createTestDatabase();
    readDb = await createTestDatabase();

    commandService = new UserCommandService(writeDb);
    queryService = new UserQueryService(readDb);

    // Setup event synchronization
    setupEventSynchronization(writeDb, readDb);
  });

  it('should synchronize read model after command execution', async () => {
    // Arrange
    const createUserCommand: CreateUserCommand = {
      userId: 'user-123',
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    };

    const getUserQuery: GetUserByIdQuery = {
      userId: 'user-123'
    };

    // Act
    await commandService.executeCommand(createUserCommand);

    // Wait for synchronization
    await sleep(100);

    // Assert
    const user = await queryService.executeQuery<GetUserByIdQuery, UserDto>(getUserQuery);
    expect(user).not.toBeNull();
    expect(user!.username).toBe('testuser');
    expect(user!.email).toBe('test@example.com');
  });
});
```

## Common Challenges and Solutions

### 1. Eventual Consistency

**Challenge**: Read models may not immediately reflect the latest state

**Solutions**:
- Implement versioning and conflict resolution
- Use read-through caching with TTL
- Provide real-time updates through WebSockets
- Design UI to handle stale data gracefully

### 2. Complexity Overhead

**Challenge**: CQRS adds architectural complexity

**Solutions**:
- Start simple and evolve toward CQRS
- Use frameworks and libraries that support CQRS patterns
- Implement CQRS only for bounded contexts that benefit from it
- Create clear documentation and diagrams

### 3. Testing Complexity

**Challenge**: Testing distributed systems with eventual consistency

**Solutions**:
- Use test containers for realistic database testing
- Implement proper test data setup and teardown
- Test both individual components and integration scenarios
- Use in-memory databases for fast unit tests

### 4. Debugging and Monitoring

**Challenge**: Tracking commands and events across services

**Solutions**:
- Implement distributed tracing
- Use correlation IDs for request tracking
- Create comprehensive logging for commands and events
- Set up monitoring dashboards for read/write performance

## CQRS vs Traditional CRUD

| Aspect | Traditional CRUD | CQRS |
|--------|----------------|------|
| **Data Model** | Single normalized model | Separate read and write models |
| **Scaling** | Uniform scaling for reads and writes | Independent scaling for reads and writes |
| **Performance** | Optimized for general use case | Optimized for specific read/write patterns |
| **Complexity** | Simple to implement | Higher architectural complexity |
| **Flexibility** | Limited by single model | Different technologies for reads and writes |
| **Consistency** | Strong consistency | Strong with a shared database, eventual with separate stores |

## Related Patterns

- **Event Sourcing**: Often used with CQRS to store domain events
- **Domain-Driven Design (DDD)**: CQRS fits well with DDD bounded contexts
- **Saga Pattern**: For managing distributed transactions across services
- **Event-Driven Architecture**: CQRS naturally fits event-driven systems

## Tools and Frameworks

### TypeScript/JavaScript
- **NestJS**: Built-in CQRS module

### Language-neutral
- **EventStore**: Event sourcing database

### Java
- **Axon Framework**: Comprehensive CQRS and event sourcing
- **Spring Boot**: CQRS support with Spring Data
- **Kafka**: Event streaming for distributed systems

### .NET
- **MediatR**: Popular mediator implementation
- **NServiceBus**: Enterprise service bus with CQRS support
- **MassTransit**: Distributed application framework

## Best Practices

1. **Start Simple**: Begin with basic CQRS and evolve as needed
2. **Use in Bounded Contexts**: Apply CQRS where it provides clear benefits
3. **Design Clear Boundaries**: Well-defined command and query contracts
4. **Implement Proper Error Handling**: Handle failures gracefully
5. **Monitor Performance**: Track read and write performance separately
6. **Document Architecture**: Maintain clear documentation of the CQRS structure
7. **Test Thoroughly**: Test both individual components and integration scenarios

## Conclusion

CQRS is a pattern worth having in the toolbox and a hard one to use well.
It earns its cost in a few complex domains and in systems with a large gap between read and write load, and only inside the bounded contexts that need it.
Everywhere else a single CRUD model, perhaps with a reporting database for the heaviest queries, is simpler and safer.

## Related Topics

- [[domain-driven-design|Domain-Driven Design]]
- [[event-bus|Event Bus]]
- [[orthogonal-architecture|Orthogonal Architecture]]
- [[solid-principles|SOLID Principles]]
- [[knowledge/tools-and-technology/web-and-internet-technologies/decentralized-web/holochain/concepts/eventual-consistency|Eventual Consistency]]
- [[knowledge/tools-and-technology/programming-and-software-development/development-patterns/index|Development Patterns]]

## References and Further Reading

- Martin Fowler, ["CQRS"](https://martinfowler.com/bliki/CQRS.html), bliki, 14 July 2011
- Martin Fowler, ["CommandQuerySeparation"](https://martinfowler.com/bliki/CommandQuerySeparation.html)
- Martin Fowler, ["ReportingDatabase"](https://martinfowler.com/bliki/ReportingDatabase.html)
- Greg Young, ["CQRS, Task Based UIs, Event Sourcing agh!"](http://codebetter.com/gregyoung/2010/02/16/cqrs-task-based-uis-event-sourcing-agh/)
- Udi Dahan, ["Clarified CQRS"](http://www.udidahan.com/2009/12/09/clarified-cqrs/)
- "Domain-Driven Design" by Eric Evans
- "Implementing Domain-Driven Design" by Vaughn Vernon
- "Patterns, Principles, and Practices of Domain-Driven Design" by Scott Millett
