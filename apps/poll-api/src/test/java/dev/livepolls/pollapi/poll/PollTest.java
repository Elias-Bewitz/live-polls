package dev.livepolls.pollapi.poll;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class PollTest {

    @Test
    void newPollHasOptionsAndNoVotes() {
        Poll poll = new Poll("Tabs or spaces?", List.of("Tabs", "Spaces"));

        PollDtos.PollDto dto = PollDtos.PollDto.from(poll);

        assertThat(dto.options()).extracting(PollDtos.OptionDto::text).containsExactly("Tabs", "Spaces");
        assertThat(dto.totalVotes()).isZero();
    }
}
