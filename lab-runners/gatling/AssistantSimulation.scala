import io.gatling.core.Predef._
import io.gatling.http.Predef._

class AssistantSimulation extends Simulation {
  val httpProtocol = http.baseUrl("http://localhost:8000")
  val scn = scenario("generate").exec(http("generate").get("/generate?prompt=hello"))
  setUp(scn.inject(rampUsers(100).during(30))).protocols(httpProtocol)
}

