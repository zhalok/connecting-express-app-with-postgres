const express = require("express")
const { Client } = require("pg")
const morgan = require("morgan")
const { loggerMiddleware } = require("./middlewares")

const port = 8080

const databaseConfig = {
  host: "localhost",
  port: 5432,
  user: "postgres",
  password: "postgres",
  database: "postgres",
}


const app = express()

app.use(express.json())

app.use(loggerMiddleware())

app.post("/v1/bookings", async (req, res) => {
  const { ticketId, userId } = req.body
      const client = new Client(databaseConfig)


  try {
await client.connect()
    await client.query(`begin transaction isolation level serializable`)
    console.log(`started transaction for v1 booking`)

    // check if the ticket is available
    const ticket = await client.query(
      `select * from tickets where id = ${ticketId}`,
    )

    const totalAvailableTickets = await client.query(
      `select * from tickets where is_booked = 'f'`,
    )

    if (!ticket.rowCount || ticket.rows?.[0]?.is_booked) {
      client.query(`abort`)

      res.status(404).json({
        message: `ticket with ${ticketId} not available`,
      })
      return
    }
    const bookingPrice =
      ticket.rows[0].price + (totalAvailableTickets.rowCount <= 10 ? 10 : 0)

    console.log("updating ticket")
    // mark ticket as booked
    const updateTicketResult = await client.query(
      `update tickets set is_booked = 't' where id = ${ticketId} returning *`,
    )

    // create new booking
    const newBooking = await client.query(
      `insert into bookings (ticket_id, user_id, booking_price) values (${ticketId},${userId},${bookingPrice})`,
    )

    // adding a 5 second delay simulation
    await new Promise((resolve) => setTimeout(resolve, 10 * 1000))

    await client.query(`commit`)
    console.log("commited transaction for v1 booking")

    res.status(201).json({
      message: "ticket booked",
      bookingId: newBooking.rows?.[0]?.id,
    })
  } catch (e) {
    console.log("error", e)
    await client.query("abort")

    res.status(500).json({
      message: "something went wrong",
    })
  }finally{
    await client.end()
  }
})

app.post("/v2/bookings", async (req, res) => {
  const { ticketId, userId } = req.body
      const client = new Client(databaseConfig)


  try {
    await client.connect()
    await client.query(`begin transaction isolation level serializable`)
    console.log("started transaction for v2 booking")

    // check if the ticket is available
    const ticket = await client.query(
      `select * from tickets where id = ${ticketId}`,
    )

    const totalAvailableTickets = await client.query(
      `select * from tickets where is_booked = 'f'`,
    )

    if (!ticket.rowCount || ticket.rows?.[0]?.is_booked) {
      client.query(`abort`)

      res.status(404).json({
        message: `ticket with ${ticketId} not available`,
      })
      return
    }
    const bookingPrice =
      ticket.rows[0].price + (totalAvailableTickets.rowCount <= 10 ? 10 : 0)

    console.log("updating ticket")
    // mark ticket as booked
    const updateTicketResult = await client.query(
      `update tickets set is_booked = 't' where id = ${ticketId} returning *`,
    )

    // create new booking
    const newBooking = await client.query(
      `insert into bookings (ticket_id, user_id, booking_price) values (${ticketId},${userId},${bookingPrice})`,
    )

    throw new Error("Something weent wrong")

    await client.query(`commit`)

    res.status(201).json({
      message: "ticket booked",
      bookingId: newBooking.rows?.[0]?.id,
    })
  } catch (e) {
    console.log("error", e)
    await client.query("abort")
    console.log("aborted transaction for v2 booking")

    res.status(500).json({
      message: "something went wrong",
    })
  }finally{
    await client.end()
  }
})

  app.listen(port, () => {
    console.log(`server 1 app listening on port ${port}`)
  })