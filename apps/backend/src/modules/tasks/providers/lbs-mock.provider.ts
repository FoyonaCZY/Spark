import { Injectable } from "@nestjs/common";

@Injectable()
export class LbsMockProvider {
  getDistanceLabel() {
    const options = ["距你500m", "距你1.2km", "同城可达", "附近3km"];
    return options[Math.floor(Math.random() * options.length)];
  }
}
