import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import reactor.core.publisher.Flux

@RestController
class AssistantController(private val client: WebClient) {
    @GetMapping("/assistant")
    fun assistant(@RequestParam q: String): Flux<String> =
        client.get()
            .uri("/generate?prompt={q}", q)
            .retrieve()
            .bodyToFlux(String::class.java)
            .doOnCancel { println("stream cancelled") }
}

