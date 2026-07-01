import express from 'express';
import bodyParser from 'body-parser';

import routes from './routes/routes';
import { initDb } from './config/db';

const app = express()
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
const port = 3000;

app.get('/', (req, res) => {
  res.send('Welcome to my diary app!')
})

app.use('/api/v1', routes);
app.use((req, res) => {
  res.status(404).json({
    status: 'Failed',
    message: 'Page not found'
  });
});

// Catch any error thrown inside a route (for example, the database being
// unreachable) and return it as JSON instead of a default HTML error page.
// Express 5 automatically forwards rejected async handlers here.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    status: 'Failed',
    message: 'Something went wrong on the server',
  });
});

// Make sure the database tables exist BEFORE we start accepting requests.
initDb()
  .then(() => {
    app.listen(port, () => {
      console.log(`Example app listening on port ${port}`)
    });
  })
  .catch((err) => {
    console.error('Could not start: database setup failed.', err);
    process.exit(1);
  });

export default app;
