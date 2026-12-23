# Banco de dados (planejado — v0.4)
Entidades: User, Club, Stadium, ClubStadium(N:N), Championship, Match, Sector, SeatRow, Seat, MatchSeat, TicketCategory, PriceRule, Reservation, Order, OrderItem, Payment, Ticket, StadiumAsset, Panorama.

Relações principais: Stadium 1─N Sector 1─N SeatRow 1─N Seat; Match N─1 Stadium; **MatchSeat(matchId, seatId, status, UNIQUE(matchId, seatId))** guarda a disponibilidade por partida; Reservation (expiração) → Order 1─N OrderItem → Ticket; Order 1─N Payment.
Regras: migrations + seeds do Prisma; reservas e compra em transação (`SELECT … FOR UPDATE` ou update condicional em MatchSeat); job de expiração de reservas.
