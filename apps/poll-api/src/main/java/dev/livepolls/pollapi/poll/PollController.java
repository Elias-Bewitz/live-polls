package dev.livepolls.pollapi.poll;

import dev.livepolls.pollapi.poll.PollDtos.CreatePollRequest;
import dev.livepolls.pollapi.poll.PollDtos.PollDto;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/polls")
public class PollController {

    private final PollService service;

    public PollController(PollService service) {
        this.service = service;
    }

    @GetMapping
    public List<PollDto> list() {
        return service.list();
    }

    @GetMapping("/{id}")
    public PollDto get(@PathVariable long id) {
        return service.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PollDto create(@Valid @RequestBody CreatePollRequest request) {
        return service.create(request);
    }

    @PostMapping("/{pollId}/options/{optionId}/votes")
    public PollDto vote(@PathVariable long pollId, @PathVariable long optionId) {
        return service.vote(pollId, optionId);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id) {
        service.delete(id);
    }
}
