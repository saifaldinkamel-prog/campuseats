import { Controller, MessageEvent, Param, ParseIntPipe, Sse } from '@nestjs/common';
import { Observable, concatMap, from, interval, map, startWith, takeUntil, timer } from 'rxjs';
import { OrdersService } from './orders.service.js';

// EventSource connects directly to this public route.
@Controller('orders')
export class OrdersStreamController {
  constructor(private readonly orders: OrdersService) {}

  @Sse(':id/stream')
  stream(@Param('id', ParseIntPipe) id: number): Observable<MessageEvent> {
    let last = 0;
    return interval(2000).pipe(
      startWith(-1),
      concatMap(async tick => tick === -1 ? [await this.orders.current(id)] : this.orders.events(id, last)),
      concatMap(rows => from(rows)),
      map(row => {
        last = row.id;
        return { data: { status: row.status, time: row.time } };
      }),
      takeUntil(timer(4 * 60 * 1000)),
    );
  }
}
