package com.example

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.context.annotation.Bean
import org.springframework.core.env.Environment
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.reactive.function.client.WebClient
import reactor.core.publisher.Flux

@SpringBootApplication
class AssistantApplication {
    @Bean
    fun webClient(env: Environment): WebClient =
        WebClient.create(env.getProperty("INFERENCE_URL", "http://localhost:8000"))
}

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

fun main(args: Array<String>) {
    runApplication<AssistantApplication>(*args)
}

