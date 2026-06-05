import { app } from './app.js';
import { config } from './config.js';

app.listen(config.port, () => {
  console.log(`Voz Ativa API ouvindo na porta ${config.port}`);
});
