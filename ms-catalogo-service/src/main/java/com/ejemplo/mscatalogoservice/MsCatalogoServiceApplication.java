package com.ejemplo.mscatalogoservice;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.NestedExceptionUtils;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.env.StandardEnvironment;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.BindException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.nio.channels.ServerSocketChannel;
import java.util.Map;
import java.util.UUID;

@SpringBootApplication
@OpenAPIDefinition(info = @Info(title = "API Catálogo", version = "1.0",
        description = "Microservicio de catálogo"))

public class
MsCatalogoServiceApplication {

    private static final int FIRST_PORT = 8081;
    private static final int LAST_PORT = 65535;

    public static void main(String[] args) {
        StandardEnvironment startupEnvironment = new StandardEnvironment();
        if (new DefaultApplicationArguments(args).containsOption("server.port")
                || startupEnvironment.containsProperty("server.port")
                || startupEnvironment.containsProperty("PORT")) {
            SpringApplication.run(MsCatalogoServiceApplication.class, args);
            return;
        }

        int firstCandidate = FIRST_PORT;
        while (true) {
            PortSelection selection = new PortSelection(firstCandidate);
            SpringApplication application = new SpringApplication(MsCatalogoServiceApplication.class);
            application.addInitializers(selection);
            try {
                application.run(args);
                return;
            } catch (RuntimeException failure) {
                // El puerto puede ocuparse entre la comprobación y el arranque de Tomcat.
                if (selection.port == 0 || selection.port == LAST_PORT
                        || !(NestedExceptionUtils.getMostSpecificCause(failure) instanceof BindException)) {
                    throw failure;
                }
                firstCandidate = selection.port + 1;
            }
        }
    }

    private static final class PortSelection implements ApplicationContextInitializer<ConfigurableApplicationContext> {
        private final int firstCandidate;
        private int port;

        private PortSelection(int firstCandidate) {
            this.firstCandidate = firstCandidate;
        }

        @Override
        public void initialize(ConfigurableApplicationContext context) {
            ConfigurableEnvironment environment = context.getEnvironment();
            if (environment.getProperty("server.port", Integer.class, FIRST_PORT) != FIRST_PORT) {
                return;
            }
            InetAddress address = environment.getProperty("server.address", InetAddress.class);
            port = findAvailablePort(address, firstCandidate);
            environment.getPropertySources().addFirst(
                    new MapPropertySource("catalogoPort", Map.of("server.port", port)));
            environment.getPropertySources().addLast(new MapPropertySource("catalogoInstance",
                    Map.of("spring.application.instance_id", port + ":" + UUID.randomUUID())));
        }
    }

    private static int findAvailablePort(InetAddress address, int firstCandidate) {
        try {
            if (address != null && !address.isAnyLocalAddress() && NetworkInterface.getByInetAddress(address) == null) {
                throw new IllegalArgumentException("La dirección de Catálogo no está asignada a una interfaz local: " + address);
            }
            for (int candidate = firstCandidate; candidate <= LAST_PORT; candidate++) {
                try (ServerSocketChannel probe = ServerSocketChannel.open()) {
                    probe.bind(new InetSocketAddress(address, candidate));
                    return candidate;
                } catch (BindException occupied) {
                    // La próxima iteración comprueba el siguiente puerto.
                }
            }
        } catch (IOException failure) {
            throw new UncheckedIOException("No se pudo comprobar el puerto de Catálogo", failure);
        }
        throw new IllegalStateException("No hay puertos libres a partir de " + firstCandidate);
    }

}
