import express from 'express';
import bodyParser from 'body-parser';

import routes from './routes/routes';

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

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
});

export default app;
