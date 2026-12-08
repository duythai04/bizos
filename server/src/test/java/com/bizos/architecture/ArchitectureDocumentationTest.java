package com.bizos.architecture;

import com.bizos.ServerApplication;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;

class ArchitectureDocumentationTest {

    @Test
    void shouldGenerateArchitectureDocumentation() {
        ApplicationModules modules =
                ApplicationModules.of(ServerApplication.class);

        Documenter.Options options = Documenter.Options.defaults()
                .withOutputFolder("target/modulith-docs");

        Documenter.DiagramOptions diagramOptions =
                Documenter.DiagramOptions.defaults()
                        .withElementsWithoutRelationships(
                                Documenter.DiagramOptions.ElementsWithoutRelationships.VISIBLE
                        );

        new Documenter(modules, options)
                .writeModulesAsPlantUml(diagramOptions)
                .writeIndividualModulesAsPlantUml(diagramOptions)
                .writeModuleCanvases();
    }
}