package dev.livepolls.pollapi.poll;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public final class PollDtos {

    private PollDtos() {}

    public record CreatePollRequest(
            @NotBlank @Size(max = 200) String question,
            @Size(min = 2, max = 10) List<@NotBlank @Size(max = 100) String> options) {}

    public record OptionDto(Long id, String text, int votes) {}

    public record PollDto(Long id, String question, Instant createdAt, int totalVotes, List<OptionDto> options) {

        static PollDto from(Poll poll) {
            return new PollDto(
                    poll.getId(),
                    poll.getQuestion(),
                    poll.getCreatedAt(),
                    poll.getTotalVotes(),
                    poll.getOptions().stream()
                            .map(o -> new OptionDto(o.getId(), o.getText(), o.getVotes()))
                            .toList());
        }
    }
}
